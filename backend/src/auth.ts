import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { SUPERADMIN_USERNAME } from "../../shared/superadmin";

const envFile = fileURLToPath(new URL("../.env", import.meta.url));
if (existsSync(envFile)) process.loadEnvFile(envFile);

function required(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set. Copy backend/.env.example to backend/.env and fill it in.`);
  return value;
}

const SUPERADMIN_PASSWORD = required("SUPERADMIN_PASSWORD");
const SECRET = required("SESSION_SECRET");
const COOKIE = "ezzibox-admin";
const MAX_AGE = 60 * 60 * 24 * 30;

function digest(value: string) {
  return createHash("sha256").update(value).digest();
}

function same(left: string, right: string) {
  return timingSafeEqual(digest(left), digest(right));
}

function sign(body: string) {
  return createHmac("sha256", SECRET).update(body).digest("base64url");
}

export function loginSuperadmin(username: string, password: string) {
  const usernameOk = same(username, SUPERADMIN_USERNAME);
  const passwordOk = same(password, SUPERADMIN_PASSWORD);
  if (!usernameOk || !passwordOk) return { ok: false as const, error: "Invalid superadmin credentials." };
  return { ok: true as const };
}

export function sessionCookie(secure: boolean) {
  const body = Buffer.from(JSON.stringify({ role: "superadmin", exp: Date.now() + MAX_AGE * 1000 })).toString("base64url");
  const token = `${body}.${sign(body)}`;
  const secureFlag = secure ? "; Secure" : "";
  return `${COOKIE}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${MAX_AGE}${secureFlag}`;
}

export function clearCookie() {
  return `${COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`;
}

export function isSuperadmin(cookieHeader: string | undefined) {
  const match = /(?:^|;\s*)ezzibox-admin=([^;]+)/.exec(cookieHeader ?? "");
  const token = match?.[1];
  if (!token) return false;
  const [body, mac] = decodeURIComponent(token).split(".");
  if (!body || !mac) return false;
  const expected = sign(body);
  const left = Buffer.from(mac);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) return false;
  try {
    const parsed: unknown = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (typeof parsed !== "object" || parsed === null) return false;
    const role = "role" in parsed ? parsed.role : "";
    const exp = "exp" in parsed ? parsed.exp : 0;
    return role === "superadmin" && typeof exp === "number" && exp > Date.now();
  } catch {
    return false;
  }
}
