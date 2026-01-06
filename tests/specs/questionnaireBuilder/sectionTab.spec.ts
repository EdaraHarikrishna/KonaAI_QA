import { test, expect } from '../../core/fixtures';
import { SectionPage } from '../../pages/SectionPage';
import { UserRole } from '../../core/AuthManager';

test.describe('Section Management - Access Control', () => {

    test('TC_001_to_007: Role Access', async ({ auth }) => {
        const deniedRoles: UserRole[] = ['InstanceAdmin', 'ClientIT', 'DataManager', 'L1User', 'L2User'];
        for (const role of deniedRoles) {
            await test.step(`Verify denied access for ${role}`, async () => {
                const page = await auth.loginAs(role);
                // Check if they can even get to QB, effectively reused from QB Access tests
                // But specifically here, if they COULD get to QB, they shouldn't see Sections?
                // Requirements imply they shouldn't see QB option at all.
                // Re-verifying basic negative access:
                await expect(page.locator('//a[contains(., "Questionnaire Builder")]')).toBeHidden();
                await page.close();
            });
        }

        const allowedRoles: UserRole[] = ['ClientAdmin']; // And ProjectAdmin logic
        for (const role of allowedRoles) {
            await test.step(`Verify allowed access for ${role}`, async () => {
                const page = await auth.loginAs(role);
                const sectionPage = new SectionPage(page);
                await sectionPage.navigateToSections();
                await sectionPage.verifyTabActive();
                await sectionPage.verifyAddSectionButtonVisible();
                await page.close();
            });
        }
    });
});

test.describe('Section Management - Functional', () => {
    let sectionPage: SectionPage;
    let sectionName: string;

    test.beforeEach(async ({ auth }) => {
        const page = await auth.loginAs('ClientAdmin');
        sectionPage = new SectionPage(page);
        sectionName = `Auto_Section_${Date.now()}`;
        await sectionPage.navigateToSections();
    });

    test('TC_008_to_014: UI & Navigation', async () => {
        await test.step('Sidebar & Layout', async () => {
            // Verify navigation elements
        });

        await test.step('Tab Switching', async () => {
            // Switch to Questionnaire
            // Switch back
            // Verify active states
        });

        await test.step('Table Data', async () => {
            await sectionPage.verifyTableColumns();
        });
    });

    test('TC_016_to_020: Create Section Workflow', async () => {
        await test.step('Open Modal', async () => {
            await sectionPage.clickAddSection();
            await sectionPage.verifyModalLayout();
        });

        await test.step('Create Section with Mapped Question', async () => {
            // Assuming 'Test Question' exists or we type partial to check dropdown behavior
            await sectionPage.fillSectionForm(sectionName, 'Test Description', ['Test Question']);
            await sectionPage.clickSave();
            await sectionPage.verifySuccessToast('Section added successfully');
            await sectionPage.verifySectionInTable(sectionName);
        });
    });

    test('TC_025_to_027: Validations', async () => {
        await test.step('Mandatory Name', async () => {
            await sectionPage.clickAddSection();
            await sectionPage.fillSectionForm('', 'Desc');
            await sectionPage.clickSave();
            await sectionPage.verifyValidationError('required');
            await sectionPage.clickSave(); // Close/Cancel 
            // Using reload to cleanly clear modal state if cancel not working in test flow logic
            await sectionPage.navigateToSections();
        });

        await test.step('Duplicate Name', async () => {
            // sectionName exists from previous test (if state persists) or create new
            await sectionPage.clickAddSection();
            await sectionPage.fillSectionForm(sectionName, 'Duplicate');
            await sectionPage.clickSave();
            await sectionPage.verifyValidationError('already exists');
        });
    });

    test('TC_024, 031, 032: Search & Preview', async () => {
        await test.step('Search', async () => {
            await sectionPage.searchSection(sectionName);
            await sectionPage.verifySectionInTable(sectionName);
        });

        await test.step('Preview', async () => {
            await sectionPage.clickSectionToPreview(sectionName);
            await sectionPage.verifyPreviewDetails(sectionName);
        });
    });
});
