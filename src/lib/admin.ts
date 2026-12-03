export const ADMIN_EMAIL = "mdcatstrip@gmail.com";

export function isAdmin(email?: string | null): boolean {
  return email === ADMIN_EMAIL;
}
