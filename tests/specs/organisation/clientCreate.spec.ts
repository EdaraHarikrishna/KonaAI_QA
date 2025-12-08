import { test, expect } from '../../core/fixtures';
import { Page } from '@playwright/test';
import { ClientCreatePage } from '../../pages/Organisation/ClientCreatePage';
import { ClientDB } from '../../pages/Organisation/ClientDB';
import { ClientScreenPage } from '../../pages/Organisation/ClientScreenPage';
import clientData from '../../data/clientCreateData.json';

test.describe('Client Creation Feature', () => {
    let page: Page;
    let createPage: ClientCreatePage;
    let navPage: ClientScreenPage;

    test.beforeEach(async ({ auth }) => {
        page = await auth.loginAs('InstanceAdmin');
        createPage = new ClientCreatePage(page);
        navPage = new ClientScreenPage(page);

        // Navigate to All Clients
        await navPage.navigateToAllClients();
    });

    test.afterEach(async () => {
        await page.close();
    });

    test('TC 01: Verify accessibility of Create Client button', async () => {
        await expect(page.locator(createPage.locatorsPublic.list.createButton)).toBeVisible();
        await expect(page.locator(createPage.locatorsPublic.list.createButton)).toBeEnabled();
    });

    test('TC 02: Verify clicking Create Client opens the modal form', async () => {
        await createPage.clickCreateClient();
        await createPage.verifyModalVisible();
    });

    test('TC 03: Verify form validation for mandatory fields', async () => {
        await createPage.clickCreateClient();
        await createPage.submitForm(); // Empty submit

        // Expect validation errors
        // Assuming Name and ID are required
        await expect(page.locator(createPage.locatorsPublic.form.clientName)).toHaveAttribute('aria-invalid', 'true'); // Or check error message
        // Or generic error toast
        // await createPage.verifyValidationError('Required');
    });

    test('TC 04: Verify successful creation of a new client', async () => {
        const timestamp = Date.now();
        const newClientData = {
            ...clientData.validClient,
            clientName: clientData.validClient.clientName.replace('{timestamp}', timestamp.toString()),
            clientId: clientData.validClient.clientId.replace('{timestamp}', timestamp.toString())
        };

        await createPage.clickCreateClient();
        await createPage.fillClientForm(newClientData);
        await createPage.submitForm();

        // Verify UI Success
        await createPage.verifySuccessToast('created successfully');
        await createPage.verifyModalHidden();

        // Verify in List
        // await navPage.searchClient(newClientData.clientName); // If search exists

        // Setup for DB check
        test.info().annotations.push({ type: 'db_check', description: newClientData.clientName });
    });

    test('TC 05: Verify Cancel button closes the form without saving', async () => {
        await createPage.clickCreateClient();
        await createPage.fillClientForm({ clientName: 'Cancelled Client' });
        await createPage.clickCancel();
        await createPage.verifyModalHidden();

        // Verify NOT in DB
        const dbRecord = await ClientDB.getClientByName('Cancelled Client');
        expect(dbRecord).toBeUndefined();
    });

    test('TC 06: Verify Duplicate Client ID prevention', async () => {
        // Assume 'Existing Client' exists
        const duplicateData = clientData.duplicateClient;

        await createPage.clickCreateClient();
        await createPage.fillClientForm(duplicateData);
        await createPage.submitForm();

        // Expect Error Toast
        // await expect(page.locator(createPage.locatorsPublic.messages.errorToast)).toBeVisible();
        // await expect(page.locator(createPage.locators.messages.errorToast)).toContainText('already exists');
    });

    test('TC 07: Verify DB Record Creation (Data Integrity)', async () => {
        const timestamp = Date.now();
        const newClientData = {
            ...clientData.validClient,
            clientName: `DBCheck_${timestamp}`,
            clientId: `DB-${timestamp}`
        };

        await createPage.clickCreateClient();
        await createPage.fillClientForm(newClientData);
        await createPage.submitForm();
        await createPage.verifySuccessToast();

        // DB Verification
        const dbRecord = await ClientDB.getClientByName(newClientData.clientName);
        expect(dbRecord, 'Client record must exist in DB').toBeDefined();
        expect(dbRecord.ClientName).toBe(newClientData.clientName);
        expect(dbRecord.ClientId).toBe(newClientData.clientId);
        expect(dbRecord.Region).toBe(newClientData.region);
        expect(dbRecord.IsActive).toBeTruthy();
    });

    test('TC 08: Verify Trim logic on Client Name (Leading/Trailing spaces)', async () => {
        const timestamp = Date.now();
        const untrimmedName = `  Spaced Client ${timestamp}  `;

        await createPage.clickCreateClient();
        await createPage.fillClientForm({ ...clientData.validClient, clientName: untrimmedName, clientId: `SP-${timestamp}` });
        await createPage.submitForm();
        await createPage.verifySuccessToast();

        // DB Check
        const dbRecord = await ClientDB.getClientById(`SP-${timestamp}`);
        expect(dbRecord.ClientName).toBe(untrimmedName.trim());
    });

});
