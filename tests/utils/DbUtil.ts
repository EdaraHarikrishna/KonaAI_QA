import * as sql from 'mssql';
import { createTestLogger } from './logger.util';

export class DbUtil {
    private static logger = createTestLogger('DbUtil');

    private static config = {
        user: process.env.DB_USER || 'sa',
        password: process.env.DB_PASSWORD || 'password',
        server: process.env.DB_SERVER || 'localhost',
        database: process.env.DB_NAME || 'EnterpriseDB',
        options: {
            encrypt: true,
            trustServerCertificate: true // Change to false for production
        }
    };

    /**
     * Executes a SELECT query and returns the recordset.
     * @param query SQL Query
     * @returns Promise<any[]>
     */
    static async executeQuery(query: string): Promise<any[]> {
        let pool;
        try {
            this.logger.info(`Connecting to DB: ${this.config.server}`);
            pool = await sql.connect(this.config);
            this.logger.info(`Executing Query: ${query}`);
            const result = await pool.request().query(query);
            return result.recordset;
        } catch (err) {
            this.logger.error(`Database Query Failed: ${err}`);
            throw err;
        } finally {
            if (pool) {
                await pool.close();
            }
        }
    }
}
