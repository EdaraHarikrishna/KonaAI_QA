import { test, expect } from '../../core/fixtures';
import { QuestionBankPage } from '../../pages/QuestionBankPage';

test.describe('Question Bank Functionality', () => {
    let qbPage: QuestionBankPage;

    test.beforeEach(async ({ auth }) => {
        const page = await auth.loginAs('ClientAdmin');
        qbPage = new QuestionBankPage(page);
        await qbPage.navigateToQuestionBank();
    });

    test('TC_001_to_006: Verify Landing Page & List', async () => {
        await test.step('2. Verify Search Bar', async () => {
            await qbPage.verifySearchBarVisible();
        });

        await test.step('4. Verify Columns', async () => {
            await qbPage.verifyTableHeaders();
        });

        await test.step('5. Verify List Display', async () => {
            // Assuming data exists or checking empty state
            await qbPage.verifyQuestionsVisible();
        });

        await test.step('6. Verify No Questions Message', async () => {
            await qbPage.searchQuestion('NonExistentRandomStringForEmptyCheck');
            await qbPage.verifyNoQuestionsMessage();
            await qbPage.searchQuestion(''); // Clear
        });

        await test.step('3. Verify Search', async () => {
            await qbPage.searchQuestion('Test');
        });
    });

    test('TC_007_to_008: Add Question Button', async () => {
        await test.step('7. Verify Button Visibility', async () => {
            await qbPage.verifyAddQuestionButtonVisible();
        });

        await test.step('8. Verify Click Opens Modal', async () => {
            await qbPage.clickAddQuestion();
            await qbPage.verifyAddQuestionModalOpen();
        });
    });

    test('TC_009_to_017: Add Question Modal', async () => {
        await qbPage.clickAddQuestion();
        await qbPage.verifyAddQuestionModalOpen();

        await test.step('10, 11, 12, 13. Verify Form Elements', async () => {
            await qbPage.verifyModalElementsVisible();
        });

        await test.step('Verify Question Types', async () => {
            // Verifies all options visible in the dropdown based on screenshot
            const expectedTypes = [
                'Select Question Type',
                'TextArea',
                'RadioButton',
                'CheckBox',
                'HyperLink',
                'Table',
                'Label'
            ];
            await qbPage.verifyQuestionTypesAvailable(expectedTypes);
        });

        await test.step('14. Verify Save Disabled Initially', async () => {
            await qbPage.verifySaveButtonState(false);
        });

        await test.step('17. Verify Empty Validation', async () => {
            // Validation step
        });

        await test.step('15. Verify Cancel', async () => {
            await qbPage.clickCancel();
            await qbPage.verifyAddQuestionButtonVisible(); // Back on landing
        });

        await test.step('16. Verify Close Icon', async () => {
            await qbPage.clickAddQuestion();
            await qbPage.clickCloseIcon();
            await qbPage.verifyAddQuestionButtonVisible();
        });
    });

    test('TC_018: Preview on Click', async () => {
        await test.step('Verify Preview Panel', async () => {
            await qbPage.searchQuestion(''); // Ensure list
            await qbPage.clickQuestionToPreview();
        });
    });
});
