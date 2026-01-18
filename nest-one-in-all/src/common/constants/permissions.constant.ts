export const PERMISSIONS = {
  USER: {
    CREATE: 'user:create',
    READ: 'user:read',
    UPDATE: 'user:update',
    DELETE: 'user:delete',
  },
  ROLE: {
    CREATE: 'role:create',
    READ: 'role:read',
    UPDATE: 'role:update',
    DELETE: 'role:delete',
  },
  PERMISSION: {
    CREATE: 'permission:create',
    READ: 'permission:read',
    UPDATE: 'permission:update',
    DELETE: 'permission:delete',
  },
  BLOG: {
    CREATE: 'blog:create',
    READ: 'blog:read',
    UPDATE: 'blog:update',
    DELETE: 'blog:delete',
  },
  CATEGORY: {
    CREATE: 'category:create',
    READ: 'category:read',
    UPDATE: 'category:update',
    DELETE: 'category:delete',
  },
} as const;

export type Permission =
  | (typeof PERMISSIONS.USER)[keyof typeof PERMISSIONS.USER]
  | (typeof PERMISSIONS.ROLE)[keyof typeof PERMISSIONS.ROLE]
  | (typeof PERMISSIONS.PERMISSION)[keyof typeof PERMISSIONS.PERMISSION]
  | (typeof PERMISSIONS.BLOG)[keyof typeof PERMISSIONS.BLOG]
  | (typeof PERMISSIONS.CATEGORY)[keyof typeof PERMISSIONS.CATEGORY];
