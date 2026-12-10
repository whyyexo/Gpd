import { fetchMakesForYear } from "@/lib/vehicles/nhtsa";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const year = Number(new URL(request.url).searchParams.get("year"));
  const min = 1990;
  const max = new Date().getFullYear() + 1;
  if (!Number.isInteger(year) || year < min || year > max) {
    return NextResponse.json({ error: "Année invalide." }, { status: 400 });
  }

  try {
    const makes = await fetchMakesForYear(year);
    return NextResponse.json({ year, makes });
  } catch {
    return NextResponse.json({ error: "Marques indisponibles." }, { status: 502 });
  }
}
