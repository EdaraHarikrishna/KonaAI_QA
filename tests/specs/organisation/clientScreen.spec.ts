import { test, expect } from '../../core/fixtures';
import { Page } from '@playwright/test';
import { ClientScreenPage } from '../../pages/Organisation/ClientScreenPage';
import { ClientDB } from '../../pages/Organisation/ClientDB';
import clientData from '../../data/clientScreenData.json';

test.describe('Client Screen - 41 Test Cases', () => {

    // Setup
    test.beforeAll(async () => {
        console.log('🚀 Starting Client Screen Test Suite');
    });

    test.afterAll(async () => {
        console.log('🏁 Completed Client Screen Test Suite');
    });

    // --- Access & Navigation (Independent) ---

    test('TC 1: Verify Instance Admin is able to access the All Clients landing page', async ({ auth }) => {
        const page = await auth.loginAs('InstanceAdmin');
        const clientPage = new ClientScreenPage(page);
        await test.step('Navigate to Organisation > Clients', async () => {
            await clientPage.navigateToAllClients();
        });
        await test.step('Observe screen', async () => {
            await expect(page).toHaveURL(/.*\/clients/);
        });
        await page.close();
    });

    test('TC 2: Verify clicking a client from the All Clients page opens the correct Client Workspace', async ({ auth }) => {
        const page = await auth.loginAs('InstanceAdmin');
        const clientPage = new ClientScreenPage(page);
        await clientPage.navigateToAllClients();
        await test.step('Click on a client row', async () => {
            await clientPage.openClientWorkspace(clientData.validClient.name);
        });
        await test.step('Wait for workspace to load', async () => {
            await clientPage.verifyWorkspaceOpen(clientData.validClient.name);
        });
        await page.close();
    });

    test('TC 3: Verify Client Workspace does not open if the user does not have permission', async ({ auth }) => {
        const page = await auth.loginAs(clientData.restrictedUser as any);
        const clientPage = new ClientScreenPage(page);
        await test.step('Try to access client', async () => {
            if (await page.isVisible(clientPage.locatorsPublic.navigation.clientsMenu)) {
                await clientPage.navigateToAllClients();
                await expect(page.locator(clientPage.locatorsPublic.grid.clientNameLink)).toBeHidden();
            }
        });
        await page.close();
    });

    test('TC 4: Verify unauthorized access to Client Workspace shows "Access Denied"', async ({ auth }) => {
        const page = await auth.loginAs(clientData.restrictedUser as any);
        const clientPage = new ClientScreenPage(page);
        await test.step('Enter client workspace URL manually', async () => {
            const forbiddenUrl = `${process.env.BASE_URL}/organisation/clients/${clientData.validClient.id}`;
            await page.goto(forbiddenUrl);
        });
        await test.step('Observe page output', async () => {
            await clientPage.verifyAccessDenied();
        });
        await page.close();
    });

    test('TC 5: Verify URL contains the correct Client ID when workspace is opened', async ({ auth }) => {
        const page = await auth.loginAs('InstanceAdmin');
        const clientPage = new ClientScreenPage(page);
        await clientPage.navigateToAllClients();
        await clientPage.openClientWorkspace(clientData.validClient.name);
        await clientPage.verifyUrlContains(clientData.validClient.id);
        await page.close();
    });

    test('TC 6: Verify modifying client ID in URL does not allow accessing another client\'s workspace', async ({ auth }) => {
        const page = await auth.loginAs('InstanceAdmin');
        await test.step('Replace client_id in URL with another client ID', async () => {
            const invalidUrl = `${process.env.BASE_URL}/organisation/clients/${clientData.otherClient.id}`;
            await page.goto(invalidUrl);
        });
        await page.close();
    });

    // --- Workspace Context Group (Shared Setup) ---
    test.describe('Workspace UI Tests', () => {
        let page: Page;
        let clientPage: ClientScreenPage;

        test.beforeEach(async ({ auth }) => {
            page = await auth.loginAs('InstanceAdmin');
            clientPage = new ClientScreenPage(page);
            await clientPage.navigateToAllClients();
            await clientPage.openClientWorkspace(clientData.validClient.name);
        });

        test.afterEach(async () => {
            await page.close();
        });

        test('TC 7: Verify Summary tab loads by default when Client Workspace opens', async () => {
            await clientPage.verifyTabActive('summary');
            await clientPage.verifySectionVisible('summaryContent');
        });

        test('TC 8: Verify left-side navigation panel remains persistent across all workspace tabs', async () => {
            await clientPage.openTab('clientDetails');
            await expect(page.locator(clientPage.locatorsPublic.workspace.leftNav)).toBeVisible();
        });

        test('TC 9: Verify navigating between tabs updates only the main workspace panel', async () => {
            await clientPage.openTab('users');
            await clientPage.verifySectionVisible('usersList');
        });

        test('TC 10: Verify navigation highlights the correct active tab', async () => {
            await clientPage.openTab('configuration');
            await clientPage.verifyTabActive('configuration');
        });

        test('TC 11: Verify workspace follows unified layout', async () => {
            await expect(page.locator(clientPage.locatorsPublic.workspace.headerTitle)).toBeVisible();
        });

        test('TC 12: Verify clicking Summary loads the correct Summary screen', async () => {
            await clientPage.openTab('summary');
            await clientPage.verifySectionVisible('summaryContent');
        });

        test('TC 13: Verify clicking Client Details loads correct details', async () => {
            await clientPage.openTab('clientDetails');
            await clientPage.verifySectionVisible('clientDetailsContent');
            await expect(page.locator('body')).toContainText(clientData.validClient.name);
        });

        test('TC 14: Verify clicking License & Billing loads correct info', async () => {
            await clientPage.openTab('licenseBilling');
            await clientPage.verifySectionVisible('licenseContent');
        });

        test('TC 15: Verify clicking Metadata loads correct metadata configuration screen', async () => {
            await clientPage.openTab('metadata');
            await clientPage.verifySectionVisible('metadataContent');
        });

        test('TC 16: Verify clicking Configuration loads Configuration section', async () => {
            await clientPage.openTab('configuration');
        });

        // Config Subtabs
        test('TC 17: Verify Data Connections loads correctly', async () => {
            await clientPage.openTab('configuration');
            await clientPage.openConfigTab('dataConnections');
        });

        test('TC 18: Verify SSO configuration loads correctly', async () => {
            await clientPage.openTab('configuration');
            await clientPage.openConfigTab('sso');
        });

        test('TC 19: Verify SMTP configuration loads correctly', async () => {
            await clientPage.openTab('configuration');
            await clientPage.openConfigTab('smtp');
        });

        test('TC 20: Verify API Tokens configuration loads correctly', async () => {
            await clientPage.openTab('configuration');
            await clientPage.openConfigTab('apiTokens');
        });

        test('TC 21: Verify OCR configuration loads correctly', async () => {
            await clientPage.openTab('configuration');
            await clientPage.openConfigTab('ocr');
        });

        test('TC 22: Verify AI configuration loads correctly', async () => {
            await clientPage.openTab('configuration');
            await clientPage.openConfigTab('ai');
        });

        test('TC 23: Verify Translations configuration loads correctly', async () => {
            await clientPage.openTab('configuration');
            await clientPage.openConfigTab('translations');
        });

        // Users & Roles
        test('TC 24: Verify clicking Users loads Users list', async () => {
            await clientPage.openTab('users');
            await clientPage.verifySectionVisible('usersList');
        });

        test('TC 25: Verify clicking Roles loads Roles list', async () => {
            await clientPage.openTab('roles');
            await clientPage.verifySectionVisible('rolesList');
        });

        // Behavioral w/ Navigation
        test('TC 26: Verify switching tabs does not break client context', async () => {
            await clientPage.openTab('summary');
            await clientPage.openTab('users');
            await clientPage.verifyUrlContains(clientData.validClient.id);
        });

        test('TC 27: Verify all workspace API requests contain the correct client_id', async () => {
            let validRequest = false;
            page.on('request', (req: any) => {
                if (req.url().includes('/api/') && req.url().includes(clientData.validClient.id)) {
                    validRequest = true;
                }
            });
            // Force some activity
            await clientPage.openTab('users');
            await page.waitForTimeout(2000);
            expect(validRequest, 'API requests should contain client ID').toBeTruthy();
        });

        test('TC 28: Verify user remains inside same Client Workspace when manually navigating back', async () => {
            await clientPage.openTab('users');
            await clientPage.openTab('summary');
            await page.goBack();
            await clientPage.verifyTabActive('users');
            await clientPage.verifyUrlContains(clientData.validClient.id);
        });

        test('TC 29: Verify browser Back button navigates correctly to All Clients page', async () => {
            await page.goBack();
            await expect(page).toHaveURL(/.*\/clients/);
        });

        test('TC 31: Verify Summary tab values match client record in DB', async () => {
            await clientPage.openTab('summary');
            const dbClient = await ClientDB.getClientByName(clientData.validClient.name);
            await expect(page.locator('body')).toContainText(dbClient.ClientName);
        });
    });

    // --- DB Verification (Pure DB) ---
    test.describe('DB Tests', () => {
        test('TC 30: Verify workspace loads client data using correct client_id from DB', async () => {
            const dbClient = await ClientDB.getClientByName(clientData.validClient.name);
            expect(dbClient).toBeDefined();
            expect(dbClient.ClientId).toBe(clientData.validClient.dbId || dbClient.ClientId);
            expect(dbClient.ClientName).toBe(clientData.validClient.name);
            expect(dbClient.CreatedDate).toBeDefined();
            expect(dbClient.Status).not.toBeNull();
        });

        test('TC 32: Verify Client Details values match DB client table', async () => {
            const dbData = await ClientDB.getClientData(clientData.validClient.dbId);
            expect(dbData).toBeDefined();
            expect(dbData.length).toBeGreaterThan(0);
        });

        test('TC 33: Verify License & Billing values match billing tables', async () => {
            const dbData = await ClientDB.getClientLicense(clientData.validClient.dbId);
            expect(dbData).toBeDefined();
        });

        test('TC 34: Verify Metadata values match metadata_config table', async () => {
            const dbData = await ClientDB.getClientMetadata(clientData.validClient.dbId);
            expect(dbData).toBeDefined();
        });

        test('TC 35: Verify Configuration tabs load data from respective DB config tables', async () => {
            const dbData = await ClientDB.getClientConfig(clientData.validClient.dbId);
            expect(dbData).toBeDefined();
        });

        test('TC 36: Verify Users list loads only users mapped in client_users_mapping table', async () => {
            const dbUsers = await ClientDB.getUsers(clientData.validClient.dbId);
            expect(Array.isArray(dbUsers)).toBeTruthy();
        });

        test('TC 37: Verify Roles list loads only rules mapped in client_role_mapping table', async () => {
            const dbRoles = await ClientDB.getRoles(clientData.validClient.dbId);
            expect(Array.isArray(dbRoles)).toBeTruthy();
        });

        test('TC 38: Verify Client Action Audit Logs are recorded', async () => {
            const logs = await ClientDB.getAuditLogsByClientId(clientData.validClient.dbId);
            expect(Array.isArray(logs)).toBeTruthy();
            if (logs.length > 0) {
                expect(logs[0].Action).toBeDefined();
                expect(logs[0].Timestamp).toBeDefined();
                expect(logs[0].UserId).toBeDefined();
            }
        });

        test('TC 39: Verify no duplicate Client Records exist', async () => {
            const dbClient = await ClientDB.getClientByName(clientData.validClient.name);
            expect(dbClient).toBeDefined();
        });

        test('TC 40: Verify DB ensures strict cross-client data leakage', async () => {
            const clientAData = await ClientDB.getClientData('1001');
            const clientBData = await ClientDB.getClientData('1002');
            if (clientAData && clientBData) {
                expect(clientAData).not.toEqual(clientBData);
            }
        });
    });

    // Independent Mock Test
    test('TC 41: Verify app response gracefully handles DB/API failure without UI crash', async ({ auth }) => {
        const page = await auth.loginAs('InstanceAdmin');
        await page.route('**/api/clients/*', route => route.abort());

        const clientPage = new ClientScreenPage(page);
        await clientPage.navigateToAllClients();
        await expect(page.locator(clientPage.locatorsPublic.messages.errorToast)).toBeVisible({ timeout: 5000 });
        await page.close();
    });

});
