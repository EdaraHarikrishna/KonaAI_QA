import { test, expect } from '../../core/fixtures';
import { QuestionBankPage } from '../../pages/QuestionBankPage';
import { SectionPage } from '../../pages/SectionPage';
import { QuestionnaireBuilderPage } from '../../pages/QuestionnaireBuilderPage';

test.describe('End-to-End Questionnaire Workflow: Data Seeding', () => {
    let qbPage: QuestionnaireBuilderPage;
    let sectionPage: SectionPage;
    let bankPage: QuestionBankPage;

    // Data Structures
    const questionTypes = ['TextArea', 'RadioButton', 'CheckBox', 'HyperLink', 'Table', 'Label'];
    // 5 Sections * 5 Questions = 25 Questions Total
    const sectionsData = Array.from({ length: 5 }, (_, i) => ({
        name: `AutoSection_${Date.now()}_${i}`,
        description: `Description for section ${i}`,
        questions: Array.from({ length: 5 }, (_, j) => ({
            label: `Q${i}_${j}_${questionTypes[j % questionTypes.length]}_${Date.now()}`,
            type: questionTypes[j % questionTypes.length],
            options: (['RadioButton', 'CheckBox'].includes(questionTypes[j % questionTypes.length])) ? ['Option A', 'Option B', 'Option C'] : []
        }))
    }));

    const questionnaireName = `MasterQuestionnaire_${Date.now()}`;

    test.beforeEach(async ({ auth }) => {
        const page = await auth.loginAs('ClientAdmin');
        qbPage = new QuestionnaireBuilderPage(page);
        sectionPage = new SectionPage(page);
        bankPage = new QuestionBankPage(page);
    });

    test('Create 25 Questions, 5 Sections, 1 Questionnaire', async () => {

        // 1. Create All Questions in Question Bank
        await test.step('Step 1: Create 25 Questions in Bank', async () => {
            await bankPage.navigateToQuestionBank();

            for (const section of sectionsData) {
                for (const q of section.questions) {
                    await bankPage.clickAddQuestion();
                    await bankPage.addQuestion(q.type, q.label, q.options);
                    await bankPage.verifySuccessToast('Question added'); // Assuming toast or modal close
                    // Verify back on list or close needed? addQuestion saves and closes usually.
                    // await bankPage.verifyAddQuestionButtonVisible();
                }
            }
        });

        // 2. Create Sections with Mapped Questions
        await test.step('Step 2: Create 5 Sections with Mapped Questions', async () => {
            await sectionPage.navigateToSections();

            for (const section of sectionsData) {
                await sectionPage.clickAddSection();
                // Map all 5 questions belonging to this section
                const questionLabels = section.questions.map(q => q.label);
                await sectionPage.fillSectionForm(section.name, section.description, questionLabels);
                await sectionPage.clickSave();
                await sectionPage.verifySuccessToast('Section added');
            }
        });

        // 3. Create Questionnaire with Mapped Sections
        await test.step('Step 3: Create Questionnaire with 5 Sections', async () => {
            await qbPage.navigateToBuilder();
            await qbPage.clickCreateQuestionnaire();
            await qbPage.enterQuestionnaireName(questionnaireName);

            for (const section of sectionsData) {
                await qbPage.clickAddSection();
                await qbPage.selectSectionInModal(section.name);
                await qbPage.confirmModalSelection();
                await qbPage.verifySectionInPanel(section.name);
            }

            await qbPage.clickSave();
            await qbPage.verifySuccessToast('Questionnaire saved');
        });

    });
});
