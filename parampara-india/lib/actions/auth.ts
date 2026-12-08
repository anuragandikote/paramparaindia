"use server";

export async function signup() {
  return {
    success: false,
    error:
      "Public registration is disabled. CRM accounts are provisioned only by an administrator.",
  };
}
