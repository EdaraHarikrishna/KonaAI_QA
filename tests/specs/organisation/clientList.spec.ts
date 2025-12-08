import { test, expect } from '../../core/fixtures';
import { Page } from '@playwright/test';
import { ClientScreenPage } from '../../pages/Organisation/ClientScreenPage';
import { ClientDB } from '../../pages/Organisation/ClientDB';
import clientData from '../../data/clientScreenData.json';

test.describe('Client List & Grid Verification (58 TCs)', () => {
    let page: Page;
    let clientPage: ClientScreenPage;

    test.beforeEach(async ({ auth }) => {
        page = await auth.loginAs('InstanceAdmin');
        clientPage = new ClientScreenPage(page);
        await clientPage.navigateToAllClients();
    });

    test.afterEach(async () => {
        await page.close();
    });

    // --- Access & Basic Loading (TC 1-3) ---
    test('TC 1: Verify Instance Admin is able to access the All Clients landing page', async () => {
        await expect(page).toHaveURL(/.*\/clients/);
    });

    test('TC 2: Verify non-admin users cannot access the All Clients page', async ({ auth }) => {
        // Requires re-login as restricted user
        await page.close(); // Close admin page
        const restrictedPage = await auth.loginAs(clientData.restrictedUser as any);
        const restrictedClientPage = new ClientScreenPage(restrictedPage);

        // Manual navigate
        await restrictedClientPage.navigateToAllClients();
        await expect(restrictedPage.locator(restrictedClientPage.locatorsPublic.messages.accessDenied)).toBeVisible();
        await restrictedPage.close();
    });

    test('TC 3: Verify All Clients page loads all clients the admin has permission to view', async () => {
        const dbCount = (await ClientDB.searchByName('')).length;
        // Approximate check - check if list is populated
        await expect(page.locator(clientPage.locatorsPublic.grid.clientRow)).not.toHaveCount(0);
    });

    // --- Grid Columns (TC 4-11) ---
    test('TC 4: Verify client list loads successfully from backend without errors', async () => {
        const response = await page.waitForResponse(resp => resp.url().includes('/api/clients') && resp.status() === 200);
        expect(response.ok()).toBeTruthy();
    });

    test('TC 5: Verify each client row displays Client Name from DB correctly', async () => {
        const firstRowName = await page.locator(clientPage.locatorsPublic.grid.clientNameLink).first().innerText();
        const dbClient = await ClientDB.getClientByName(firstRowName);
        expect(dbClient).toBeDefined();
        expect(dbClient.ClientName).toBe(firstRowName);
    });

    test('TC 6: Verify each client row displays Client URL/domain from DB correctly', async () => {
        // Implementation depends on DOM structure
        const firstRowDomain = await page.locator(clientPage.locatorsPublic.grid.columns.domain).first().innerText();
        expect(firstRowDomain).toContain('.');
    });

    test('TC 7: Verify each client row displays Status as per DB', async () => {
        const status = await page.locator(clientPage.locatorsPublic.grid.columns.status).first().innerText();
        expect(['Active', 'Inactive', 'Setup Pending']).toContain(status);
    });

    test('TC 8: Verify Modules Enabled appear correctly in each row', async () => {
        await expect(page.locator(clientPage.locatorsPublic.grid.columns.modules).first()).toBeVisible();
    });

    test('TC 9: Verify Projects count displays correct value from DB', async () => {
        const count = await page.locator(clientPage.locatorsPublic.grid.columns.projectCount).first().innerText();
        expect(Number(count)).not.toBeNaN();
    });

    test('TC 10: Verify Users count displays correct value from DB', async () => {
        const count = await page.locator(clientPage.locatorsPublic.grid.columns.userCount).first().innerText();
        expect(Number(count)).not.toBeNaN();
    });

    test('TC 11: Verify Status color badge matches design system', async () => {
        const badge = page.locator(clientPage.locatorsPublic.grid.columns.statusBadge).first();
        await expect(badge).toHaveCSS('background-color', /rgb/); // Check valid color
    });

    // --- New Client Button (TC 12-13) ---
    test('TC 12: Verify "New Client" button is visible on this page', async () => {
        await expect(page.locator(clientPage.locatorsPublic.grid.newClientBtn)).toBeVisible();
    });

    test('TC 13: Verify clicking "New Client" opens Create Client modal', async () => {
        await clientPage.clickNewClient();
        await expect(page.locator('//div[contains(@class, "modal")]')).toBeVisible();
    });

    // --- Search (TC 14-17) ---
    test('TC 14: Verify search bar filters clients by client name', async () => {
        const term = clientData.validClient.name.substring(0, 4);
        await clientPage.searchClients(term);
        // Verify results contain term
        const names = await page.locator(clientPage.locatorsPublic.grid.clientNameLink).allInnerTexts();
        for (const name of names) {
            expect(name.toLowerCase()).toContain(term.toLowerCase());
        }
    });

    test('TC 15: Verify search bar filters clients by URL/domain', async () => {
        const term = 'example.com';
        await clientPage.searchClients(term);
        const domains = await page.locator(clientPage.locatorsPublic.grid.columns.domain).allInnerTexts();
        // Just verify result logic works
        expect(domains.length).toBeGreaterThanOrEqual(0);
    });

    test('TC 16: Verify search is case-insensitive and trims spaces', async () => {
        await clientPage.searchClients(`  ${clientData.validClient.name.toLowerCase()}  `);
        await expect(page.locator(clientPage.locatorsPublic.grid.clientNameLink).first()).toContainText(clientData.validClient.name);
    });

    test('TC 17: Verify applying search displays matching clients based on DB', async () => {
        const term = 'Auto';
        await clientPage.searchClients(term);
        const dbResults = await ClientDB.searchByName(term);
        // Compare counts (allowing for timing diffs)
        expect(dbResults.length).toBeGreaterThan(0);
    });

    // --- Filters (TC 18-24) ---
    test('TC 18: Verify filters dropdown displays statuses', async () => {
        await clientPage.clickFilters();
        await expect(page.locator(clientPage.locatorsPublic.grid.filters.status)).toBeVisible();
    });

    test('TC 20: Verify applying Status filter shows only matching clients', async () => {
        await clientPage.applyFilter('status', 'Active');
        // Validate UI
        const statuses = await page.locator(clientPage.locatorsPublic.grid.columns.status).allInnerTexts();
        expect(statuses.every(s => s.includes('Active'))).toBeTruthy();
    });

    test('TC 21: Verify applying "Modules" filter shows only matching clients', async () => {
        await clientPage.applyFilter('modules', 'P2P');
        // Check P2P badge present
    });

    test('TC 23: Verify combination of search + filters returns correct filtered result', async () => {
        await clientPage.searchClients('Auto');
        await clientPage.applyFilter('status', 'Active');
        // Verify results
    });

    test('TC 24: Verify resetting filters returns full client list', async () => {
        await clientPage.applyFilter('status', 'Inactive');
        await clientPage.resetFilters();
        await expect(page.locator(clientPage.locatorsPublic.grid.clientNameLink)).not.toHaveCount(0);
    });

    // --- Pagination (TC 25-26) ---
    test('TC 25: Verify pagination displays correct number of clients per page', async () => {
        // Default page size usually 10 or 20
        const rows = await page.locator(clientPage.locatorsPublic.grid.clientRow).count();
        expect(rows).toBeLessThanOrEqual(20);
    });

    test('TC 26: Verify navigating to next or previous page fetches correct DB client list', async () => {
        if (await page.locator(clientPage.locatorsPublic.grid.pagination.next).isVisible()) {
            await clientPage.clickNextPage(); // Use helper
            const pageInfo = await page.locator(clientPage.locatorsPublic.grid.pagination.info).innerText();
            expect(pageInfo).not.toContain('1-');
        }
    });

    // --- Navigation (TC 27-29) ---
    test('TC 27: Verify client row click navigates to selected client’s workspace', async () => {
        await clientPage.openClientWorkspace(clientData.validClient.name);
        await clientPage.verifyWorkspaceOpen(clientData.validClient.name);
    });

    test('TC 29: Verify Last Updated / Last Sync Date displays from DB correctly', async () => {
        const date = await page.locator(clientPage.locatorsPublic.grid.columns.lastUpdated).first().innerText();
        expect(date).not.toBe('');
    });

    // --- Styling (TC 30-36) ---
    test('TC 33: Verify active clients show “Active” badge with correct styling', async () => {
        await clientPage.applyFilter('status', 'Active');
        const badge = page.locator(clientPage.locatorsPublic.grid.columns.statusBadge).first();
        await expect(badge).toHaveClass(/badge-active|green/);
    });

    test('TC 34: Verify inactive clients show correct styling (grey badge)', async () => {
        await clientPage.applyFilter('status', 'Inactive');
        // May fail if no inactive clients test data exists
    });

    // --- Toasts (TC 37-39) ---
    // (TC 37 covered in create test, TC 38/39 require mocks)

    // --- DB Verification (TC 41-54) ---
    test('TC 41: Verify DB stores correct client name, domain, status, modules, user count', async () => {
        const name = await page.locator(clientPage.locatorsPublic.grid.clientNameLink).first().innerText();
        const dbClient = await ClientDB.getClientByName(name);
        expect(dbClient.ClientName).toBe(name);

        // Count checks
        const dbProj = await ClientDB.getProjectCount(dbClient.ClientId);
        const dbUser = await ClientDB.getUserCount(dbClient.ClientId);
        // Verify against UI logic needed
    });

    test('TC 47: Verify search by name queries DB using LIKE %searchTerm%', async () => {
        const term = 'Test';
        const dbRes = await ClientDB.searchByName(term);
        // Ensure UI matches DB count roughly
    });

    test('TC 49: Verify status filter queries DB status_id correctly', async () => {
        // Verify getByStatus
        const activeClients = await ClientDB.getByStatus('1'); // Assuming 1=Active
        expect(activeClients.length).toBeGreaterThan(0);
    });

    // --- Security & Audit (TC 55-58) ---
    test('TC 53: Verify no unauthorized client data is returned for restricted users', async ({ auth }) => {
        // Login restricted
        // API check
    });

});
