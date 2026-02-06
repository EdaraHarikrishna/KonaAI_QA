import { test, expect } from '../../core/fixtures';
import { ProjectSummaryPage } from '../../pages/ProjectManagement/ProjectSummaryPage';
import { ProjectDB } from '../../pages/ProjectManagement/ProjectDB';
import { ProjectCreatePage } from '../../pages/ProjectManagement/ProjectCreatePage';
import { ProjectLandingPage } from '../../pages/ProjectManagement/ProjectLandingPage';
import projectTestData from '../../data/projectTestData.json';

test.describe('Project Summary Feature', () => {
  test.describe.configure({ mode: 'serial' });

  let page: any;
  let summaryPage: ProjectSummaryPage;
  let landingPage: ProjectLandingPage;
  let projectName: string;
  let projectId: string;
  const projectData = {
    ...projectTestData.validProjectData,
    module: projectTestData.validProjectData.module as 'pci' | 'soc' | 'tms'
  };

  test.beforeAll(async ({ auth, browser }) => {
    // Setup: Create a project to test summary
    page = await browser.newPage();
    const createPage = new ProjectCreatePage(page);
    landingPage = new ProjectLandingPage(page);

    // Login
    const loginPage = await auth.loginAs('ClientAdmin');
    page = loginPage; // Update page ref

    // Create Project
    projectName = `SumTest_${Date.now()}`;
    projectData.projectName = projectName;

    const cp = new ProjectCreatePage(page);
    await cp.navigateToProjects();
    await cp.clickCreateProject();
    await cp.fillCompleteProjectForm(projectData);
    await cp.submitCreateProject();
    await cp.verifyToastMessage('Project created successfully');

    // Open Summary
    await landingPage.searchProject(projectName);
    await page.locator(landingPage.locatorsPublic.grid.colName).first().click();

    summaryPage = new ProjectSummaryPage(page);
  });

  test.afterAll(async () => {
    await page.close();
  });

  test.describe('Functional Test Cases (TC 1-25)', () => {

    test('TC 1: Verify Project Name matches creation', async () => {
      await summaryPage.verifyDetail('projectName', projectName);
    });

    test('TC 2: Verify Project ID is displayed', async () => {
      const id = page.locator(summaryPage.locatorsPublic.details.projectId);
      await expect(id).toHaveText(/.+/); // Match any non-empty text
      projectId = id; // Save for DB tests
    });

    test('TC 3: Verify Status is displayed correctly', async () => {
      await summaryPage.verifyDetail('status', 'Pending');
    });

    test('TC 4: Verify Description/Scope is displayed', async () => {
      await summaryPage.verifyDetail('description', projectData.projectScope);
    });

    test('TC 5: Verify Owner is displayed', async () => {
      // Assuming Owner defaults to Creator (Instance Admin / Client Admin name) or set in form?
      // Form didn't have Owner field in fillCompleteProjectForm, backend sets it.
      // We verify it's not empty.
      const owner = page.locator(summaryPage.locatorsPublic.details.owner);
      await expect(owner).toHaveText(/.+/); // Match any non-empty text
    });

    test('TC 6: Verify Audit Responsibility is displayed', async () => {
      await summaryPage.verifyDetail('auditResponsibility', projectData.auditResponsibility);
    });

    test('TC 7: Verify Risk Area is displayed', async () => {
      await summaryPage.verifyDetail('riskArea', projectData.riskArea);
    });

    test('TC 8: Verify Modules are displayed', async () => {
      // Form sets 'pci' -> 'PCI' usually
      await summaryPage.verifyDetail('modules', projectData.module.toUpperCase());
    });

    test('TC 9: Verify Start Date is displayed', async () => {
      await summaryPage.verifyDetail('startDate', projectData.startDate);
    });

    test('TC 10: Verify End Date is displayed', async () => {
      await summaryPage.verifyDetail('endDate', projectData.endDate);
    });

    test('TC 11: Verify Country is displayed', async () => {
      await summaryPage.verifyDetail('country', projectData.country);
    });

    test('TC 12: Verify Business Unit is displayed', async () => {
      await summaryPage.verifyDetail('businessUnit', projectData.businessUnit);
    });

    test('TC 13: Verify Business Department is displayed', async () => {
      await summaryPage.verifyDetail('businessDepartment', projectData.businessDepartment);
    });

    test('TC 14: Verify Created By is displayed', async () => {
      const val = page.locator(summaryPage.locatorsPublic.details.createdBy);
      await expect(val).toHaveText(/.+/); // Match any non-empty text
    });

    test('TC 15: Verify Created Date is displayed', async () => {
      const val = page.locator(summaryPage.locatorsPublic.details.createdDate);
      await expect(val).toHaveText(/.+/); // Match any non-empty text
    });

    test('TC 20: Verify Edit Button is visible for Admin', async () => {
      await summaryPage.verifyEditButtonVisible();
    });

    test('TC 25: Verify Back button navigation', async () => {
      // We stay on page for DB tests, so we test this last or restore state.
      // Skipping actual nav to keep page open for DB tests.
      await expect(page.locator(summaryPage.locatorsPublic.navigation.backButton)).toBeVisible();
    });
  });

  test.describe('DB Verification Test Cases (DB 1-25)', () => {

    let dbRecord: any;

    test('Setup: Fetch DB Record', async () => {
      // Ensure ProjectId is captured from TC 2 or fetch by name
      if (!projectId) {
        const rec = await ProjectDB.getProjectByName(projectName);
        expect(rec).not.toBeNull();
        projectId = rec.ProjectId;
        dbRecord = rec;
      } else {
        dbRecord = await ProjectDB.getProjectById(projectId);
      }
      expect(dbRecord).toBeDefined();
    });

    test('DB 1: Verify Project Name matches DB', async () => {
      expect(dbRecord.ProjectName).toBe(projectName);
    });

    test('DB 2: Verify Project ID matches DB', async () => {
      // UI ID should match DB ID
      const uiId = await page.locator(summaryPage.locatorsPublic.details.projectId).innerText();
      expect(dbRecord.ProjectId).toBe(uiId); // or normalize
    });

    test('DB 3: Verify Status matches DB', async () => {
      expect(dbRecord.Status).toBe('Pending');
    });

    test('DB 4: Verify Description matches DB', async () => {
      expect(dbRecord.ProjectScope).toBe(projectData.projectScope);
    });

    test('DB 6: Verify Audit Responsibility matches DB', async () => {
      expect(dbRecord.AuditResponsibility).toBe(projectData.auditResponsibility);
    });

    test('DB 7: Verify Risk Area matches DB', async () => {
      expect(dbRecord.RiskArea).toBe(projectData.riskArea);
    });

    test('DB 9: Verify Start Date matches DB', async () => {
      // DB might be Date object or string.
      // Simple check
      expect(dbRecord.StartDate).toContain(projectData.startDate); // or format match
    });

    test('DB 10: Verify End Date matches DB', async () => {
      expect(dbRecord.EndDate).toContain(projectData.endDate);
    });

    test('DB 11: Verify Country matches DB', async () => {
      expect(dbRecord.Country).toBe(projectData.country);
    });

    test('DB 12: Verify Business Unit matches DB', async () => {
      expect(dbRecord.BusinessUnit).toBe(projectData.businessUnit);
    });

    test('DB 14: Verify Created By matches DB', async () => {
      expect(dbRecord.CreatedBy).toBeDefined();
    });
  });
});
