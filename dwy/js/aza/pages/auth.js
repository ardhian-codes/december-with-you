import { sb, isConfigured } from "./supabase.js";
import { CONFIG } from "./config.js";

const toEmail = (u) => `${u.trim().toLowerCase()}@${CONFIG.EMAIL_DOMAIN}`;

export async function signIn(username, password) {
  if (!isConfigured) throw new Error("NOT_CONFIGURED");
  const { error } = await sb.auth.signInWithPassword({ email: toEmail(username), password });
  if (error) throw new Error("BAD_LOGIN");
  const profile = await getProfile();
  if (!profile) { await sb.auth.signOut(); throw new Error("NO_PROFILE"); }
  return profile;
}

export async function getProfile() {
  if (!isConfigured) return null;
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return null;
  const { data, error } = await sb.from("profiles").select("id,username,display_name,role").eq("id", session.user.id).maybeSingle();
  return error ? null : data;
}

/** Guard halaman. allowed = ['aza'] / ['ian'] / ['aza','ian']. Redirect ke login kalau tidak berhak. */
export async function requireRole(allowed, loginPath = "../index.html") {
  const p = await getProfile();
  if (!p || !allowed.includes(p.role)) { location.replace(loginPath); return new Promise(() => {}); }
  return p;
}

export async function signOut(loginPath = "../index.html") {
  if (sb) await sb.auth.signOut();
  location.replace(loginPath);
}

export async function changePassword(newPassword) {
  const { error } = await sb.auth.updateUser({ password: newPassword });
  if (error) throw error;
}
