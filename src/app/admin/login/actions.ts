"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { loginLimiter, rateKey, trustedClientIp } from "@/lib/rate-limit";
import {
  createAdminSession,
  verifyAdminCredentials,
} from "@/lib/admin-auth";

export type LoginState = {
  error: string | null;
};

export async function loginAdmin(
  _previousState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const failure = { error: "Invalid username/email or password." };
  if (!(formData instanceof FormData)) return failure;
  const [identifier, ...extraIdentifiers] = formData.getAll("usernameOrEmail");
  const [password, ...extraPasswords] = formData.getAll("password");
  if (typeof identifier !== "string" || typeof password !== "string" || extraIdentifiers.length ||
      extraPasswords.length || identifier.length > 320 || password.length > 1024 ||
      !identifier.trim() || !password) return failure;

  try {
    const login = identifier.trim();
    const ip = trustedClientIp(await headers());
    const pair = rateKey("login", login.toLowerCase(), ip ?? "");
    const windowMs = 15 * 60_000;
    if (!loginLimiter.take([
      { key: pair, limit: 5, windowMs },
      { key: rateKey("login-network", ip ?? ""), limit: ip ? 30 : 60, windowMs },
    ])) return failure;
    const admin = await verifyAdminCredentials(login, password);
    if (!admin) return failure;
    await createAdminSession({ adminId: admin.id, username: admin.username, email: admin.email, role: admin.role });
    loginLimiter.reset(pair);
  } catch {
    return failure;
  }

  redirect("/admin");
}
