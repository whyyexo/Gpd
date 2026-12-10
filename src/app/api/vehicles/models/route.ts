import { fetchModelsForYearMake } from "@/lib/vehicles/nhtsa";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const year = Number(params.get("year"));
  const make = String(params.get("make") ?? "").trim();
  const min = 1990;
  const max = new Date().getFullYear() + 1;

  if (!Number.isInteger(year) || year < min || year > max) {
    return NextResponse.json({ error: "Année invalide." }, { status: 400 });
  }
  if (!make) {
    return NextResponse.json({ error: "Marque requise." }, { status: 400 });
  }

  try {
    const models = await fetchModelsForYearMake(year, make);
    return NextResponse.json({ year, make, models });
  } catch {
    return NextResponse.json({ error: "Modèles indisponibles." }, { status: 502 });
  }
}
