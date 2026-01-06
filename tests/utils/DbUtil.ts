import * as sql from 'mssql';
import { createTestLogger } from './logger.util';

export class DbUtil {
    private static logger = createTestLogger('DbUtil');

    private static config = {
        user: 'harikrishna.edara@Covasant.com',
        password: 'Hari050598@',
        server: '20.193.137.242',
        database: 'KonaAI2.O',
        options: {
            encrypt: true,
            trustServerCertificate: true // Change to false for production
        }
    };

    /**
     * Creates a connection pool.
     */
    static async connect(dbConfig?: any): Promise<sql.ConnectionPool> {
        const connectionConfig = dbConfig ? { ...this.config, ...dbConfig } : this.config;
        this.logger.info(`----------------------------------------------------------------`);
        this.logger.info(`DTABASE CONNECTION REQUEST`);
        this.logger.info(`Server:   ${connectionConfig.server}`);
        this.logger.info(`Database: ${connectionConfig.database}`);
        this.logger.info(`User:     ${connectionConfig.user}`);
        this.logger.info(`----------------------------------------------------------------`);

        try {
            const pool = await sql.connect(connectionConfig);
            this.logger.info(`✅ CONNECTION SUCCESSFUL`);
            return pool;
        } catch (err) {
            this.logger.error(`❌ CONNECTION FAILED: ${err}`);
            throw err;
        }
    }

    /**
     * Executes a SELECT query.
     * @param query SQL Query
     * @param dbConfig config to create new pool (optional)
     * @param pool existing pool (optional)
     */
    static async executeQuery(query: string, dbConfig?: any, pool?: sql.ConnectionPool): Promise<any[]> {
        let localPool = false;
        try {
            if (!pool) {
                this.logger.info(`Note: Creating new temporary pool for this query.`);
                const connectionConfig = dbConfig ? { ...this.config, ...dbConfig } : this.config;

                this.logger.info(`----------------------------------------------------------------`);
                this.logger.info(`DTABASE CONNECTION REQUEST (Temp Pool)`);
                this.logger.info(`Server:   ${connectionConfig.server}`);
                this.logger.info(`Database: ${connectionConfig.database}`);
                this.logger.info(`User:     ${connectionConfig.user}`);
                this.logger.info(`----------------------------------------------------------------`);

                pool = await sql.connect(connectionConfig);
                localPool = true;
                this.logger.info(`✅ CONNECTION SUCCESSFUL`);
            }

            this.logger.info(`----------------------------------------------------------------`);
            this.logger.info(`EXECUTING QUERY`);
            this.logger.info(`Query: \n${query}`);
            this.logger.info(`----------------------------------------------------------------`);

            const result = await pool.request().query(query);

            this.logger.info(`✅ QUERY EXECUTED SUCCESSFULLY`);
            this.logger.info(`Records Fetched: ${result.recordset.length}`);
            this.logger.info(`----------------------------------------------------------------`);

            return result.recordset;
        } catch (err) {
            this.logger.error(`❌ DATABASE QUERY FAILED: ${err}`);
            throw err;
        } finally {
            if (localPool && pool) {
                await pool.close();
                this.logger.info(`Temporary connection closed.`);
            }
        }
    }
}
