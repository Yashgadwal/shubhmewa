import fs from "fs";
import path from "path";
import os from "os";

export interface StoredAdminAuth {
  passwordHash: string;
  updatedAt: string;
  updatedBy?: string;
}

declare global {
  var __SHUBHMEWA_ADMIN_AUTH__: StoredAdminAuth | undefined;
}

const TMP_ADMIN_AUTH_PATH = path.join(os.tmpdir(), "shubhmewa_admin_auth.json");
const LOCAL_ADMIN_AUTH_PATH = path.join(process.cwd(), "data", "admin-auth.json");

function safeReadAuth(filePath: string): StoredAdminAuth | null {
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, "utf-8");
      if (raw && raw.trim().length > 0) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.passwordHash === "string" && parsed.passwordHash.includes(":")) {
          return parsed as StoredAdminAuth;
        }
      }
    }
  } catch (e) {
    console.warn(`[AdminAuthStore] Could not read ${filePath}:`, e);
  }
  return null;
}

function safeWriteAuth(filePath: string, data: StoredAdminAuth): void {
  try {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
  } catch (e) {
    console.warn(`[AdminAuthStore] Could not write ${filePath}:`, e);
  }
}

export function getStoredAdminAuth(): StoredAdminAuth | null {
  if (globalThis.__SHUBHMEWA_ADMIN_AUTH__?.passwordHash) {
    return globalThis.__SHUBHMEWA_ADMIN_AUTH__;
  }

  const tmpAuth = safeReadAuth(TMP_ADMIN_AUTH_PATH);
  const localAuth = safeReadAuth(LOCAL_ADMIN_AUTH_PATH);

  let latest: StoredAdminAuth | null = null;
  if (tmpAuth && localAuth) {
    latest =
      new Date(tmpAuth.updatedAt || 0).getTime() >= new Date(localAuth.updatedAt || 0).getTime()
        ? tmpAuth
        : localAuth;
  } else {
    latest = tmpAuth || localAuth;
  }

  if (latest) {
    globalThis.__SHUBHMEWA_ADMIN_AUTH__ = latest;
  }
  return latest;
}

export function saveAdminAuthToStore(auth: StoredAdminAuth): void {
  globalThis.__SHUBHMEWA_ADMIN_AUTH__ = auth;
  safeWriteAuth(TMP_ADMIN_AUTH_PATH, auth);
  safeWriteAuth(LOCAL_ADMIN_AUTH_PATH, auth);
}
