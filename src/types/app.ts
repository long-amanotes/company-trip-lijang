export type AppRole = "user" | "admin";

export interface AppIdentity {
  id: string;
  email: string;
  displayName: string | null;
  avatarUrl: string | null;
  role: AppRole;
}
