import { proprietaryOmittedResponse } from "@/lib/proprietary";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH() {
  return proprietaryOmittedResponse();
}

export async function DELETE() {
  return proprietaryOmittedResponse();
}

export async function POST() {
  return proprietaryOmittedResponse();
}
