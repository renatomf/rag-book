import { User } from "@/generated/prisma/client";

enum UserRole {
  ADMIN = "ADMIN",
  PLATFORM = "PLATFORM",
  HR = "HR",
  MANAGER = "MANAGER",
  EMPLOYEE = "EMPLOYEE"
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  isAdmin: boolean;
  isPlatformAdmin: boolean;
  isEmployee: boolean;
  clerkId?: string;
  organizationId: string | null;
  name: string;
  role: string;
}

export function tranformUserToContext(user: User): AuthenticatedUser {
  return {
    id: user.id,
    email: user.email,
    isAdmin: user.role === UserRole.ADMIN,
    isEmployee: user.role === UserRole.EMPLOYEE,
    role: user.role,
    clerkId: user.clerkId,
    name: user.firstName + " " + user.lastName,
    organizationId: user.organizationId ?? null,
    isPlatformAdmin: user.isPlatformAdmin ?? false,
  }
}