import { YamlUtil } from './yaml.util';
import { DbUtil } from './DbUtil';

export class UserDB {
    private static queries = YamlUtil.loadYamlFile('tests/data/dbQueries.yml');

    static async getUserByEmail(email: string) {
        const query = this.queries.user.getByEmail.replace('{email}', email);
        const res = await DbUtil.executeQuery(query);
        return res[0];
    }

    static async updateBlockStatus(email: string, isLocked: boolean) {
        const status = isLocked ? 1 : 0;
        const query = this.queries.user.updateBlockStatus
            .replace('{status}', status.toString())
            .replace('{email}', email);
        return await DbUtil.executeQuery(query);
    }

    static async resetULA(email: string) {
        const query = this.queries.user.resetULA.replace('{email}', email);
        return await DbUtil.executeQuery(query);
    }

    static async acceptULA(email: string) {
        const query = this.queries.user.acceptULA.replace('{email}', email);
        return await DbUtil.executeQuery(query);
    }

    static async getULAStatus(email: string) {
        const query = this.queries.user.getULAStatus.replace('{email}', email);
        const res = await DbUtil.executeQuery(query);
        return res[0]?.IsAgreed;
    }

    static async updateClientULA(clientId: string, content: string) {
        const query = this.queries.user.updateClientULA
            .replace('{content}', content)
            .replace('{clientId}', clientId);
        return await DbUtil.executeQuery(query);
    }
}
