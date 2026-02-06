import { test, expect } from '@fixtures';
import { ApiClient } from '@utils/ApiClient';

/**
 * API Testing Examples for KonaAI
 * 
 * These tests demonstrate how to test REST APIs independently from the UI
 * Benefits:
 * - Faster execution (no browser overhead)
 * - Better error isolation
 * - Can run in parallel with UI tests
 */

test.describe('KonaAI Authentication API', () => {
    let api: ApiClient;

    test.beforeAll(() => {
        // Initialize API client with base URL
        api = new ApiClient(process.env.API_BASE_URL || 'https://api-dit.mykonaai.com');
    });

    test('POST /auth/login - Successful login returns JWT token', async () => {
        const response = await api.post('/auth/login', {
            email: 'admin@konaai.com',
            password: process.env.ADMIN_PASSWORD || 'Admin@123'
        });

        // Assert response status
        expect(response.status).toBe(200);
        expect(response.ok).toBeTruthy();

        // Assert response structure
        expect(response.data).toHaveProperty('token');
        expect(response.data).toHaveProperty('user');

        // Assert JWT token format
        const token = (response.data as any).token;
        expect(token).toMatch(/^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+$/);

        // Assert user data
        const user = (response.data as any).user;
        expect(user).toHaveProperty('email', 'admin@konaai.com');
        expect(user).toHaveProperty('role');

        // Assert response time
        expect(response.duration).toBeLessThan(2000); // < 2 seconds
    });

    test('POST /auth/login - Invalid credentials returns 401', async () => {
        const response = await api.post('/auth/login', {
            email: 'admin@konaai.com',
            password: 'WrongPassword123'
        });

        expect(response.status).toBe(401);
        expect(response.ok).toBeFalsy();
        expect(response.data).toHaveProperty('error');
    });

    test('POST /auth/login - Missing email returns 400', async () => {
        const response = await api.post('/auth/login', {
            password: 'SomePassword123'
        });

        expect(response.status).toBe(400);
        expect(response.data).toHaveProperty('error');
    });

    test('POST /auth/login - SQL injection attempt is blocked', async () => {
        const response = await api.post('/auth/login', {
            email: "admin' OR '1'='1",
            password: "admin' OR '1'='1"
        });

        expect(response.status).toBe(401);
    });
});

test.describe('KonaAI Projects API', () => {
    let api: ApiClient;
    let authToken: string;

    test.beforeAll(async () => {
        api = new ApiClient(process.env.API_BASE_URL || 'https://api-dit.mykonaai.com');

        // Login to get auth token
        const loginResponse = await api.post('/auth/login', {
            email: 'admin@konaai.com',
            password: process.env.ADMIN_PASSWORD || 'Admin@123'
        });

        authToken = (loginResponse.data as any).token;
        api.setAuthToken(authToken);
    });

    test('GET /projects - Returns list of projects', async () => {
        const response = await api.get('/projects');

        expect(response.status).toBe(200);
        expect(Array.isArray(response.data)).toBeTruthy();

        // Assert project structure
        if ((response.data as any[]).length > 0) {
            const project = (response.data as any[])[0];
            expect(project).toHaveProperty('id');
            expect(project).toHaveProperty('name');
            expect(project).toHaveProperty('status');
        }
    });

    test('POST /projects - Create new project', async () => {
        const newProject = {
            name: `API Test Project ${Date.now()}`,
            description: 'Created via API test',
            status: 'Active'
        };

        const response = await api.post('/projects', newProject);

        expect(response.status).toBe(201);
        expect(response.data).toHaveProperty('id');
        expect((response.data as any).name).toBe(newProject.name);
    });

    test('GET /projects/:id - Get project by ID', async () => {
        // First create a project
        const createResponse = await api.post('/projects', {
            name: `Test Project ${Date.now()}`,
            description: 'Test'
        });

        const projectId = (createResponse.data as any).id;

        // Then fetch it
        const response = await api.get(`/projects/${projectId}`);

        expect(response.status).toBe(200);
        expect((response.data as any).id).toBe(projectId);
    });

    test('PUT /projects/:id - Update project', async () => {
        // Create project
        const createResponse = await api.post('/projects', {
            name: 'Original Name',
            description: 'Original Description'
        });

        const projectId = (createResponse.data as any).id;

        // Update it
        const updateResponse = await api.put(`/projects/${projectId}`, {
            name: 'Updated Name',
            description: 'Updated Description'
        });

        expect(updateResponse.status).toBe(200);
        expect((updateResponse.data as any).name).toBe('Updated Name');
    });

    test('DELETE /projects/:id - Delete project', async () => {
        // Create project
        const createResponse = await api.post('/projects', {
            name: 'To Be Deleted',
            description: 'This will be deleted'
        });

        const projectId = (createResponse.data as any).id;

        // Delete it
        const deleteResponse = await api.delete(`/projects/${projectId}`);

        expect(deleteResponse.status).toBe(204);

        // Verify it's deleted
        const getResponse = await api.get(`/projects/${projectId}`);
        expect(getResponse.status).toBe(404);
    });
});

test.describe('API Performance Tests', () => {
    let api: ApiClient;

    test.beforeAll(() => {
        api = new ApiClient(process.env.API_BASE_URL || 'https://api-dit.mykonaai.com');
    });

    test('Login API responds within 1 second', async () => {
        const response = await api.post('/auth/login', {
            email: 'admin@konaai.com',
            password: process.env.ADMIN_PASSWORD || 'Admin@123'
        });

        expect(response.duration).toBeLessThan(1000);
    });

    test('Concurrent API requests handle load', async () => {
        const requests = Array(10).fill(null).map(() =>
            api.get('/health')
        );

        const responses = await Promise.all(requests);

        responses.forEach(response => {
            expect(response.status).toBe(200);
        });
    });
});

test.describe('API Security Tests', () => {
    let api: ApiClient;

    test.beforeAll(() => {
        api = new ApiClient(process.env.API_BASE_URL || 'https://api-dit.mykonaai.com');
    });

    test('Unauthorized request to protected endpoint returns 401', async () => {
        // Don't set auth token
        const response = await api.get('/projects');

        expect(response.status).toBe(401);
    });

    test('Invalid token returns 401', async () => {
        api.setAuthToken('invalid.token.here');
        const response = await api.get('/projects');

        expect(response.status).toBe(401);
    });

    test('XSS attempt in request body is sanitized', async () => {
        const response = await api.post('/auth/login', {
            email: '<script>alert("XSS")</script>@konaai.com',
            password: 'test'
        });

        // Should either reject or sanitize
        expect(response.status).not.toBe(200);
    });
});
