import { YamlUtil } from './yaml.util';
import { DbUtil } from './DbUtil';

export class UserAuditDB {
    private static queries = YamlUtil.loadYamlFile('tests/data/dbQueries.yml');

    static async getLastAuditRecord(email: string) {
        const query = this.queries.userAudit.getLastByEmail.replace('{email}', email);
        const res = await DbUtil.executeQuery(query);
        return res[0];
    }

    static async getLoginsToday(email: string) {
        const query = this.queries.userAudit.getLoginsToday.replace('{email}', email);
        return await DbUtil.executeQuery(query);
    }
}
