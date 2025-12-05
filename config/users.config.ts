
export enum UserRole {
    INSTANCE_ADMIN = 'Instance Admin',
    CLIENT_IT = 'Client IT',
    CLIENT_ADMIN = 'Client Admin',
    PROJECT_ADMIN = 'Project Admin',
    DATA_MANAGER = 'Data Manager',
    L2_INVESTIGATOR = 'L2 Investigator',
    L1_INVESTIGATOR = 'L1 Investigator',
}

export interface UserCredentials {
    username: string;
    password?: string;
    projectId?: string;
}

export const USERS: Record<UserRole, UserCredentials> = {
    [UserRole.INSTANCE_ADMIN]: {
        username: 'nsyed@konaai.com',
        password: process.env.INSTANCE_ADMIN_PASSWORD || 'Testing@1',
    },
    [UserRole.CLIENT_IT]: {
        username: 'lpasumarthi@konaai.com',
        password: 'Testing@1',
    },
    [UserRole.CLIENT_ADMIN]: {
        username: 'gnunepally@konaai.com',
        password: 'Testing@1',
    },
    [UserRole.PROJECT_ADMIN]: {
        username: 'project_admin@example.com', // No credential provided for Project Admin yet
        password: 'password123',
    },
    [UserRole.DATA_MANAGER]: {
        username: 'rk@konaai.com',
        password: 'Testing@1',
    },
    [UserRole.L2_INVESTIGATOR]: {
        username: 'rdudekula@konaai.com',
        password: 'Testing@1',
    },
    [UserRole.L1_INVESTIGATOR]: {
        username: 'bpenmetsa@konaai.com',
        password: 'Testing@1',
    },
};
