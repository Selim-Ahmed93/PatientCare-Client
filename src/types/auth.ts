export const USER_ROLES = ["USER", "OPERATOR", "ADMIN"] as const;

export type UserRole = (typeof USER_ROLES)[number];

export const USER_STATUSES = ["ACTIVE", "SUSPENDED"] as const;

export type UserStatus = (typeof USER_STATUSES)[number];

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  emailVerified?: boolean;
  image?: string | null;
  role?: UserRole | string | null;
  status?: UserStatus | string | null;
  phone?: string | null;
  bio?: string | null;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface AuthSession {
  user: AuthUser;
  session: {
    id: string;
    userId: string;
    expiresAt: string | Date;
    createdAt: string | Date;
    updatedAt: string | Date;
    token?: string;
    ipAddress?: string | null;
    userAgent?: string | null;
  };
}
