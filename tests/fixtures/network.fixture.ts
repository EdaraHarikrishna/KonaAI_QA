import { Page, TestInfo } from '@playwright/test';
import { NetworkManager } from '../utils/NetworkManager';
import { ApiTestGenerator } from '../utils/generators/ApiTestGenerator';

export const networkFixture = {
    network: [async ({ page }: { page: Page }, use: (r: NetworkManager) => Promise<void>, testInfo: TestInfo) => {
        const networkManager = new NetworkManager(page);
        await networkManager.startCapturing();

        await use(networkManager);

        // After Test: Generate API Tests
        const captured = networkManager.getCapturedRequests();
        if (captured.length > 0) {
            console.log(`[AutoApi] Captured ${captured.length} requests for ${testInfo.title}`);

            // Dynamic Generation
            const generator = new ApiTestGenerator(captured, testInfo.file);
            const generatedFile = await generator.generate();

            if (generatedFile) {
                testInfo.annotations.push({ type: 'generated_api_test', description: generatedFile });
            }
        }
    }, { auto: true }] as any
};

export type NetworkFixture = {
    network: NetworkManager;
};
