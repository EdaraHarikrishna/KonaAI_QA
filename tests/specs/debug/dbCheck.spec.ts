import { test } from '../../core/fixtures';
import { DbUtil } from '../../utils/DbUtil';

test.describe('DB Connection Verification', () => {
    test('Should connect to Database and query version', async () => {
        const dbConfig = {
            server: '20.193.137.242',
            user: 'harikrishna.edara@Covasant.com',
            database: 'KonaAI2.O',
            password: 'Hari050598@',
            options: { encrypt: true, trustServerCertificate: true }
        };

        console.log('--- Connecting to Database... ---');
        try {
            const result = await DbUtil.executeQuery('SELECT @@VERSION as Version', dbConfig);
            if (result.length > 0) {
                console.log('SUCCESS: Connected to Database!');
                console.log('DB Version:', result[0].Version);
            } else {
                console.error('ERROR: Connected but returned no data.');
            }
        } catch (err) {
            console.error('ERROR: Failed to connect.', err);
            throw err;
        }
    });
});
