import { YamlUtil } from '../../utils/yaml.util';
import { DbUtil } from '../../utils/DbUtil';

export class ProjectDB {
    private static queries = YamlUtil.loadYamlFile('tests/data/dbQueries.yml');

    static async getProjectByName(projectName: string) {
        let query = this.queries.project.getByName;
        query = query.replace('{projectName}', projectName);
        const results = await DbUtil.executeQuery(query);
        return results.length > 0 ? results[0] : null;
    }

    static async getProjectById(projectId: string) {
        const query = this.queries.project.getById.replace('{projectId}', projectId);
        const results = await DbUtil.executeQuery(query);
        return results.length > 0 ? results[0] : null;
    }

    static async getAllProjects() {
        return await DbUtil.executeQuery(this.queries.project.getAll);
    }

    static async searchByName(term: string) {
        return await DbUtil.executeQuery(this.queries.project.searchByName.replace('{term}', term));
    }

    static async searchByOwner(term: string) {
        return await DbUtil.executeQuery(this.queries.project.searchByOwner.replace('{term}', term));
    }

    static async searchByRisk(term: string) {
        return await DbUtil.executeQuery(this.queries.project.searchByRisk.replace('{term}', term));
    }

    static async getByModule(module: string) {
        return await DbUtil.executeQuery(this.queries.project.getByModule.replace('{module}', module));
    }

    static async getByStatus(status: string) {
        return await DbUtil.executeQuery(this.queries.project.getByStatus.replace('{status}', status));
    }

    static async getAuditLogsByProjectId(projectId: string) {
        let query = this.queries.audit.getByProjectId;
        query = query.replace('{projectId}', projectId);
        return await DbUtil.executeQuery(query);
    }

    static async getDataManagerEventsByProjectId(projectId: string) {
        let query = this.queries.dataManager.getEventsByProjectId;
        query = query.replace('{projectId}', projectId);
        return await DbUtil.executeQuery(query);
    }

    static async getProjectHistory(projectId: string) {
        let query = this.queries.project.getHistory;
        query = query.replace('{projectId}', projectId);
        return await DbUtil.executeQuery(query);
    }

    static async getErrorLogs() {
        return await DbUtil.executeQuery(this.queries.system.getErrorLogs);
    }
}
