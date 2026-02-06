import { YamlUtil } from '../../utils/yaml.util';
import { DbUtil } from '../../utils/DbUtil';

export class ClientDB {
    private static queries = YamlUtil.loadYamlFile('tests/data/dbQueries.yml');

    static async getClientByName(name: string) {
        const query = this.queries.client.getByName.replace('{clientName}', name);
        const res = await DbUtil.executeQuery(query);
        return res[0];
    }

    static async getClientById(id: string) {
        const query = this.queries.client.getById.replace('{clientId}', id);
        const res = await DbUtil.executeQuery(query);
        return res[0];
    }

    static async searchByName(term: string) {
        const query = this.queries.client.searchByName.replace('{term}', term);
        return await DbUtil.executeQuery(query);
    }

    static async searchByDomain(term: string) {
        const query = this.queries.client.searchByDomain.replace('{term}', term);
        return await DbUtil.executeQuery(query);
    }

    static async getProjectCount(clientId: string) {
        const query = this.queries.client.countProjects.replace('{clientId}', clientId);
        const res = await DbUtil.executeQuery(query);
        return res[0]?.Count || 0;
    }

    static async getUserCount(clientId: string) {
        const query = this.queries.client.countUsers.replace('{clientId}', clientId);
        const res = await DbUtil.executeQuery(query);
        return res[0]?.Count || 0;
    }

    static async getModules(clientId: string) {
        const query = this.queries.client.getModules.replace('{clientId}', clientId);
        const res = await DbUtil.executeQuery(query);
        return res.map((r: any) => r.ModuleName);
    }

    static async getByStatus(statusId: string) {
        const query = this.queries.client.getByStatus.replace('{statusId}', statusId);
        return await DbUtil.executeQuery(query);
    }

    static async getClientData(id: string) {
        const query = this.queries.client.getData.replace('{clientId}', id);
        return await DbUtil.executeQuery(query);
    }

    static async getClientLicense(id: string) {
        const query = this.queries.client.getLicense.replace('{clientId}', id);
        return await DbUtil.executeQuery(query);
    }

    static async getClientMetadata(id: string) {
        const query = this.queries.client.getMetadata.replace('{clientId}', id);
        return await DbUtil.executeQuery(query);
    }

    static async getClientConfig(id: string) {
        const query = this.queries.client.getConfig.replace('{clientId}', id);
        return await DbUtil.executeQuery(query);
    }

    static async getUsers(id: string) {
        const query = this.queries.client.getUsers.replace('{clientId}', id);
        return await DbUtil.executeQuery(query);
    }

    static async getRoles(id: string) {
        const query = this.queries.client.getRoles.replace('{clientId}', id);
        return await DbUtil.executeQuery(query);
    }

    static async getAuditLogsByClientId(id: string) {
        const query = this.queries.audit.getByClientId.replace('{clientId}', id);
        return await DbUtil.executeQuery(query);
    }
}
