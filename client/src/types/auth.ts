export type Role = "ADMIN" | "USER";

export type User = {
  id: string;
  fullName: string;
  email: string;
  role: Role;
  isActive?: boolean;
};

export type AuthPayload = { accessToken: string; user: User };
