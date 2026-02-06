import { Logger } from 'winston';

/**
 * API Client for testing REST APIs
 * Supports authentication, request/response logging, and retry logic
 */
export class ApiClient {
    private baseURL: string;
    private headers: Record<string, string>;
    private logger?: Logger;
    private authToken?: string;

    constructor(baseURL: string, logger?: Logger) {
        this.baseURL = baseURL;
        this.headers = {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        };
        this.logger = logger;
    }

    /**
     * Set authentication token
     */
    setAuthToken(token: string): void {
        this.authToken = token;
        this.headers['Authorization'] = `Bearer ${token}`;
    }

    /**
     * Set custom header
     */
    setHeader(key: string, value: string): void {
        this.headers[key] = value;
    }

    /**
     * GET request
     */
    async get<T = unknown>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
        return this.request<T>('GET', endpoint, undefined, options);
    }

    /**
     * POST request
     */
    async post<T = unknown>(endpoint: string, body?: unknown, options: RequestInit = {}): Promise<ApiResponse<T>> {
        return this.request<T>('POST', endpoint, body, options);
    }

    /**
     * PUT request
     */
    async put<T = unknown>(endpoint: string, body?: unknown, options: RequestInit = {}): Promise<ApiResponse<T>> {
        return this.request<T>('PUT', endpoint, body, options);
    }

    /**
     * PATCH request
     */
    async patch<T = unknown>(endpoint: string, body?: unknown, options: RequestInit = {}): Promise<ApiResponse<T>> {
        return this.request<T>('PATCH', endpoint, body, options);
    }

    /**
     * DELETE request
     */
    async delete<T = unknown>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
        return this.request<T>('DELETE', endpoint, undefined, options);
    }

    /**
     * Core request method
     */
    private async request<T>(
        method: string,
        endpoint: string,
        body?: unknown,
        options: RequestInit = {}
    ): Promise<ApiResponse<T>> {
        const url = `${this.baseURL}${endpoint}`;
        const startTime = Date.now();

        this.logger?.info(`API ${method} ${endpoint}`, { body });

        try {
            const response = await fetch(url, {
                method,
                headers: { ...this.headers, ...options.headers },
                body: body ? JSON.stringify(body) : undefined,
                ...options
            });

            const duration = Date.now() - startTime;
            let data: T | null = null;

            // Try to parse JSON response
            const contentType = response.headers.get('content-type');
            if (contentType?.includes('application/json')) {
                data = await response.json() as T;
            } else {
                data = await response.text() as unknown as T;
            }

            const result: ApiResponse<T> = {
                status: response.status,
                statusText: response.statusText,
                headers: Object.fromEntries(response.headers.entries()),
                data,
                duration,
                ok: response.ok
            };

            this.logger?.info(`API ${method} ${endpoint} - ${response.status}`, {
                duration: `${duration}ms`,
                status: response.status
            });

            return result;

        } catch (error) {
            const duration = Date.now() - startTime;
            this.logger?.error(`API ${method} ${endpoint} - FAILED`, { error, duration: `${duration}ms` });

            throw new ApiError(
                `API request failed: ${method} ${endpoint}`,
                method,
                endpoint,
                error instanceof Error ? error.message : String(error)
            );
        }
    }

    /**
     * Upload file
     * Note: For Node.js environments, convert Buffer to Blob first
     */
    async uploadFile(endpoint: string, file: File | Blob, fieldName: string = 'file'): Promise<ApiResponse<unknown>> {
        const formData = new FormData();
        formData.append(fieldName, file as Blob);

        const url = `${this.baseURL}${endpoint}`;
        const headers = { ...this.headers };
        delete headers['Content-Type']; // Let browser set it with boundary

        const response = await fetch(url, {
            method: 'POST',
            headers,
            body: formData
        });

        const data = await response.json();

        return {
            status: response.status,
            statusText: response.statusText,
            headers: Object.fromEntries(response.headers.entries()),
            data,
            duration: 0,
            ok: response.ok
        };
    }
}

/**
 * API Response interface
 */
export interface ApiResponse<T = unknown> {
    status: number;
    statusText: string;
    headers: Record<string, string>;
    data: T | null;
    duration: number;
    ok: boolean;
}

/**
 * API Error class
 */
export class ApiError extends Error {
    constructor(
        message: string,
        public method: string,
        public endpoint: string,
        public details: string
    ) {
        super(message);
        this.name = 'ApiError';
    }
}
