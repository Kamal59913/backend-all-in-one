export const PERMISSIONS = {
  auth: {
    change_password: {
      name: 'auth:change_password',
      description: 'update password',
    },
  },
  admin: {
    create: {
      name: 'admin:create',
      description: 'Create new admin users',
    },
    update: {
      name: 'admin:update',
      description: 'Update existing admin users',
    },
    delete: {
      name: 'admin:delete',
      description: 'Delete admin users',
    },
    read: {
      name: 'admin:read',
      description: 'View admin users',
    },
    read_own: {
      name: 'admin:read:own',
      description: 'View own admin users',
    },
  },
  school: {
    create: {
      name: 'school:create',
      description: 'Create new schools',
    },
    update: {
      name: 'school:update',
      description: 'Update existing schools',
    },
    delete: {
      name: 'school:delete',
      description: 'Delete schools',
    },
    read: {
      name: 'school:read',
      description: 'View school details',
    },
    read_own: {
      name: 'school:read:own',
      description: 'View school details by id',
    },
  },
  student_profile: {
    create: {
      name: 'student:create',
      description: 'Create new students',
    },
    update: {
      name: 'student:update',
      description: 'Update existing students',
    },
    delete: {
      name: 'student:delete',
      description: 'Delete students',
    },
    read: {
      name: 'student:read',
      description: 'View student profiles',
    },
    read_own: {
      name: 'student:read',
      description: 'View student profiles',
    },
  },
  teacher_profile: {
    create: {
      name: 'student:create',
      description: 'Create new students',
    },
    update: {
      name: 'student:update',
      description: 'Update existing students',
    },
    delete: {
      name: 'student:delete',
      description: 'Delete students',
    },
    read: {
      name: 'student:read',
      description: 'View student profiles',
    },
    read_own: {
      name: 'student:read',
      description: 'View student profiles',
    },
  },
  guardian_profile: {
    create: {
      name: 'student:create',
      description: 'Create new students',
    },
    update: {
      name: 'student:update',
      description: 'Update existing students',
    },
    delete: {
      name: 'student:delete',
      description: 'Delete students',
    },
    read: {
      name: 'student:read',
      description: 'View student profiles',
    },
    read_own: {
      name: 'student:read',
      description: 'View student profiles',
    },
  },
  fee: {
    create: {
      name: 'fee:create',
      description: 'Create new fee structures',
    },
    update: {
      name: 'fee:update',
      description: 'Update existing fee structures',
    },
    delete: {
      name: 'fee:delete',
      description: 'Delete fee structures',
    },
    read: {
      name: 'fee:read',
      description: 'View fee details',
    },
  },
  feed: {
    create: {
      name: 'feed:create',
      description: 'Create new feed posts',
    },
    update: {
      name: 'feed:update',
      description: 'Update existing feed posts',
    },
    delete: {
      name: 'feed:delete',
      description: 'Delete feed posts',
    },
    read: {
      name: 'feed:read',
      description: 'View feed posts',
    },
  },
  role: {
    create: {
      name: 'role:create',
      description: 'Create new roles',
    },
    update: {
      name: 'role:update',
      description: 'Update existing roles',
    },
    delete: {
      name: 'role:delete',
      description: 'Delete roles',
    },
    read: {
      name: 'role:read',
      description: 'View roles',
    },
    assign: {
      name: 'role:assign',
      description: 'Assign roles to users',
    },
  },
  permission: {
    create: {
      name: 'permission:create',
      description: 'Create new permissions',
    },
    update: {
      name: 'permission:update',
      description: 'Update existing permissions',
    },
    delete: {
      name: 'permission:delete',
      description: 'Delete permissions',
    },
    read: {
      name: 'permission:read',
      description: 'View permissions',
    },
  },
  user: {
    create: {
      name: 'user:create',
      description: 'Create new users (non-admins)',
    },
    update: {
      name: 'user:update',
      description: 'Update existing users (non-admins)',
    },
    delete: {
      name: 'user:delete',
      description: 'Delete users (non-admins)',
    },
    read: {
      name: 'user:read',
      description: 'View users (non-admins)',
    },
  },
  class: {
    create: {
      name: 'class:create',
      description: 'Create new classes',
    },
    update: {
      name: 'class:update',
      description: 'Update existing classes',
    },
    delete: {
      name: 'class:delete',
      description: 'Delete classes',
    },
    read: {
      name: 'class:read',
      description: 'View classes',
    },
    read_own: {
      name: 'class:read:own',
      description: 'View classes',
    },
  },
  section: {
    create: {
      name: 'section:create',
      description: 'Create new sections',
    },
    update: {
      name: 'section:update',
      description: 'Update existing sections',
    },
    delete: {
      name: 'section:delete',
      description: 'Delete sections',
    },
    read: {
      name: 'section:read',
      description: 'View sections',
    },
    read_own: {
      name: 'section:read:own',
      description: 'View sections',
    },
  },
  subject: {
    create: {
      name: 'subject:create',
      description: 'Create new subjects',
    },
    update: {
      name: 'subject:update',
      description: 'Update existing subjects',
    },
    delete: {
      name: 'subject:delete',
      description: 'Delete subjects',
    },
    read: {
      name: 'subject:read',
      description: 'View subjects',
    },
    read_own: {
      name: 'subject:read:own',
      description: 'View subjects',
    },
  },
  class_subject: {
    create: {
      name: 'class:subject:create',
      description: 'Create new class subjects',
    },
    update: {
      name: 'class:subject:update',
      description: 'Update existing class subjects',
    },
    delete: {
      name: 'class:subject:delete',
      description: 'Delete class subjects',
    },
    read: {
      name: 'class:subject:read',
      description: 'View class subjects',
    },
    read_own: {
      name: 'class:subject:read:own',
      description: 'View class subjects',
    },
  },
  exam: {
    create: {
      name: 'exam:create',
      description: 'Create new exams',
    },
    update: {
      name: 'exam:update',
      description: 'Update existing exams',
    },
    delete: {
      name: 'exam:delete',
      description: 'Delete exams',
    },
    read: {
      name: 'exam:read',
      description: 'View exams',
    },
  },
  attendance: {
    create: {
      name: 'attendance:create',
      description: 'Create attendance records',
    },
    update: {
      name: 'attendance:update',
      description: 'Update attendance records',
    },
    delete: {
      name: 'attendance:delete',
      description: 'Delete attendance records',
    },
    read: {
      name: 'attendance:read',
      description: 'View attendance records',
    },
  },
  assignment: {
    create: {
      name: 'assignment:create',
      description: 'Create new assignments',
    },
    update: {
      name: 'assignment:update',
      description: 'Update existing assignments',
    },
    delete: {
      name: 'assignment:delete',
      description: 'Delete assignments',
    },
    read: {
      name: 'assignment:read',
      description: 'View assignments',
    },
  },
  bus: {
    create: {
      name: 'bus:create',
      description: 'Create new buses',
    },
    update: {
      name: 'bus:update',
      description: 'Update existing buses',
    },
    delete: {
      name: 'bus:delete',
      description: 'Delete buses',
    },
    read: {
      name: 'bus:read',
      description: 'View buses',
    },
  },
  event: {
    create: {
      name: 'event:create',
      description: 'Create new events',
    },
    update: {
      name: 'event:update',
      description: 'Update existing events',
    },
    delete: {
      name: 'event:delete',
      description: 'Delete events',
    },
    read: {
      name: 'event:read',
      description: 'View events',
    },
  },
};
