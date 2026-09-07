"use server";

import { redirect } from "next/navigation";
import { authenticateAdmin } from "@/lib/auth/password";
import {
  clearSessionCookie,
  getSession,
  setSessionCookie,
} from "@/lib/auth/cookies";
import {
  checkLoginRateLimit,
  clearLoginRateLimit,
} from "@/lib/auth/rate-limit";
import { adminLoginSchema } from "@/lib/validation/auth";

export type LoginState = {
  error?: string;
};

export async function loginAction(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const parsed = adminLoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid credentials" };
  }

  const email = parsed.data.email.toLowerCase();
  const rate = checkLoginRateLimit(email);
  if (!rate.allowed) {
    return {
      error: `Too many login attempts. Try again in ${rate.retryAfterSec} seconds.`,
    };
  }

  const admin = await authenticateAdmin(email, parsed.data.password);

  if (!admin) {
    return { error: "Invalid email or password" };
  }

  clearLoginRateLimit(email);
  await setSessionCookie({ sub: admin.id, email: admin.email });
  redirect("/admin");
}

export async function logoutAction() {
  await clearSessionCookie();
  redirect("/admin/login");
}

export async function getAdminSessionAction() {
  return getSession();
}
