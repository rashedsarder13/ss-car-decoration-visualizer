"use server";

import { requireAdminSession } from "@/lib/auth/cookies";

export async function assertAdminAction() {
  return requireAdminSession();
}
