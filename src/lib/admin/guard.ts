import { isAdminRequest } from "@/lib/admin/session";
import { NextResponse } from "next/server";

export async function requireAdmin() {
  if (await isAdminRequest()) return null;
  return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
}
