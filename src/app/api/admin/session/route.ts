import { proprietaryOmittedResponse } from "@/lib/proprietary";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return proprietaryOmittedResponse();
}

export async function POST() {
  return proprietaryOmittedResponse();
}

export async function DELETE() {
  return proprietaryOmittedResponse();
}
