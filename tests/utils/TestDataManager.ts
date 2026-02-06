import { DbUtil } from '@utils/DbUtil';
import { Logger } from 'winston';

/**
 * Test Data Management System
 * Centralized system for seeding, managing, and cleaning up test data
 */
export class TestDataManager {
    private static data = new Map<string, unknown[]>();
    private static dbUtil: DbUtil;
    private static logger?: Logger;
    private static seedHistory: SeedRecord[] = [];

    /**
     * Initialize the Test Data Manager
     */
    static initialize(logger?: Logger): void {
        this.dbUtil = new DbUtil();
        this.logger = logger;
    }

    /**
     * Seed data into memory cache
     */
    static async seedMemory(entity: string, data: unknown[]): Promise<void> {
        this.logger?.info(`Seeding ${data.length} records for entity: ${entity}`);
        this.data.set(entity, data);

        this.seedHistory.push({
            entity,
            action: 'seed',
            count: data.length,
            timestamp: new Date()
        });
    }

    /**
     * Seed data into database
     */
    static async seedDatabase(table: string, records: Record<string, unknown>[]): Promise<void> {
        this.logger?.info(`Seeding ${records.length} records into table: ${table}`);

        const insertedIds: number[] = [];

        for (const record of records) {
            const columns = Object.keys(record).join(', ');
            const values = Object.values(record).map(v =>
                typeof v === 'string' ? `'${v}'` : v
            ).join(', ');

            const query = `INSERT INTO ${table} (${columns}) OUTPUT INSERTED.id VALUES (${values})`;
            const result = await DbUtil.executeQuery(query);

            if (result && result.length > 0) {
                insertedIds.push(result[0].id);
            }
        }

        this.seedHistory.push({
            entity: table,
            action: 'seed-db',
            count: records.length,
            timestamp: new Date(),
            ids: insertedIds
        });

        this.logger?.info(`Successfully seeded ${records.length} records into ${table}`);
    }

    /**
     * Get data from memory cache
     */
    static get<T = unknown>(entity: string, filter?: Partial<T>): T[] {
        const data = this.data.get(entity) as T[] || [];

        if (!filter) {
            return data;
        }

        return data.filter(item =>
            Object.entries(filter).every(([key, value]) =>
                (item as any)[key] === value
            )
        );
    }

    /**
     * Get single record from memory cache
     */
    static getOne<T = unknown>(entity: string, filter: Partial<T>): T | undefined {
        const results = this.get<T>(entity, filter);
        return results[0];
    }

    /**
     * Get data from database
     */
    static async getFromDatabase<T = unknown>(
        table: string,
        filter?: Record<string, unknown>
    ): Promise<T[]> {
        let query = `SELECT * FROM ${table}`;

        if (filter) {
            const conditions = Object.entries(filter).map(([key, value]) =>
                typeof value === 'string' ? `${key} = '${value}'` : `${key} = ${value}`
            ).join(' AND ');

            query += ` WHERE ${conditions}`;
        }

        const results = await DbUtil.executeQuery(query);
        return results as T[];
    }

    /**
     * Update data in memory cache
     */
    static update<T = unknown>(
        entity: string,
        filter: Partial<T>,
        updates: Partial<T>
    ): void {
        const data = this.data.get(entity) as T[] || [];

        const updatedData = data.map(item => {
            const matches = Object.entries(filter).every(([key, value]) =>
                (item as any)[key] === value
            );

            if (matches) {
                return { ...item, ...updates };
            }

            return item;
        });

        this.data.set(entity, updatedData);
        this.logger?.info(`Updated records in entity: ${entity}`);
    }

    /**
     * Delete data from memory cache
     */
    static delete<T = unknown>(entity: string, filter?: Partial<T>): void {
        if (!filter) {
            this.data.delete(entity);
            this.logger?.info(`Deleted all records for entity: ${entity}`);
            return;
        }

        const data = this.data.get(entity) as T[] || [];
        const filteredData = data.filter(item =>
            !Object.entries(filter).every(([key, value]) =>
                (item as any)[key] === value
            )
        );

        this.data.set(entity, filteredData);
        this.logger?.info(`Deleted matching records from entity: ${entity}`);
    }

    /**
     * Cleanup all seeded data
     */
    static async cleanup(): Promise<void> {
        this.logger?.info('Starting cleanup of all seeded data...');

        // Cleanup database records (in reverse order)
        const dbSeeds = this.seedHistory.filter(s => s.action === 'seed-db').reverse();

        for (const seed of dbSeeds) {
            if (seed.ids && seed.ids.length > 0) {
                const ids = seed.ids.join(', ');
                const query = `DELETE FROM ${seed.entity} WHERE id IN (${ids})`;
                await DbUtil.executeQuery(query);
                this.logger?.info(`Cleaned up ${seed.ids.length} records from ${seed.entity}`);
            }
        }

        // Clear memory cache
        this.data.clear();
        this.seedHistory = [];

        this.logger?.info('Cleanup complete ✓');
    }

    /**
     * Cleanup specific entity
     */
    static async cleanupEntity(entity: string): Promise<void> {
        this.logger?.info(`Cleaning up entity: ${entity}`);

        // Cleanup from database
        const dbSeeds = this.seedHistory.filter(s =>
            s.entity === entity && s.action === 'seed-db'
        );

        for (const seed of dbSeeds) {
            if (seed.ids && seed.ids.length > 0) {
                const ids = seed.ids.join(', ');
                const query = `DELETE FROM ${entity} WHERE id IN (${ids})`;
                await DbUtil.executeQuery(query);
            }
        }

        // Cleanup from memory
        this.data.delete(entity);

        // Remove from history
        this.seedHistory = this.seedHistory.filter(s => s.entity !== entity);

        this.logger?.info(`Cleanup complete for entity: ${entity}`);
    }

    /**
     * Get seed history
     */
    static getSeedHistory(): SeedRecord[] {
        return [...this.seedHistory];
    }

    /**
     * Generate test data using templates
     */
    static generateData<T>(template: DataTemplate<T>, count: number): T[] {
        const data: T[] = [];

        for (let i = 0; i < count; i++) {
            const record = {} as T;

            for (const [key, generator] of Object.entries(template)) {
                (record as any)[key] = typeof generator === 'function'
                    ? generator(i)
                    : generator;
            }

            data.push(record);
        }

        return data;
    }
}

/**
 * Seed record interface
 */
interface SeedRecord {
    entity: string;
    action: 'seed' | 'seed-db';
    count: number;
    timestamp: Date;
    ids?: number[];
}

/**
 * Data template type
 */
type DataTemplate<T> = {
    [K in keyof T]: T[K] | ((index: number) => T[K]);
};

/**
 * Example usage:
 * 
 * // In test setup:
 * test.beforeEach(async () => {
 *   await TestDataManager.seedDatabase('users', [
 *     { email: 'test1@konaai.com', role: 'Admin', status: 'Active' },
 *     { email: 'test2@konaai.com', role: 'User', status: 'Active' }
 *   ]);
 * });
 * 
 * // In test:
 * const users = await TestDataManager.getFromDatabase('users', { role: 'Admin' });
 * 
 * // In test cleanup:
 * test.afterEach(async () => {
 *   await TestDataManager.cleanup();
 * });
 */
