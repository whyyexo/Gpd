import { CAR_BRANDS } from "@/data/car-brands";

const PASSENGER_MAKES = new Set(
  [
    ...CAR_BRANDS,
    "Acura",
    "Buick",
    "GMC",
    "Ram",
    "MINI",
    "Fiat",
    "Infiniti",
    "Mitsubishi",
    "Pontiac",
    "Saturn",
    "Saab",
    "Smart",
    "Scion",
    "Rivian",
    "Lucid",
    "Polestar",
    "Suzuki",
    "Isuzu",
    "Hummer",
    "Mercury",
    "Oldsmobile",
    "Plymouth",
    "Eagle",
    "Daewoo",
    "Geo",
    "Fisker",
    "Karma",
    "Maybach",
    "Bugatti",
    "Lotus",
    "Alpine",
    "Cupra",
    "BYD",
    "Peugeot",
    "Citroën",
    "Citroen",
    "Renault",
    "Opel",
    "Seat",
    "Skoda",
  ].map((name) => normalizeMake(name)),
);

const DISPLAY_OVERRIDES: Record<string, string> = {
  BMW: "BMW",
  BYD: "BYD",
  GMC: "GMC",
  MINI: "MINI",
  "MERCEDES-BENZ": "Mercedes-Benz",
  "ROLLS-ROYCE": "Rolls-Royce",
  "LAND ROVER": "Land Rover",
  "ALFA ROMEO": "Alfa Romeo",
  "ASTON MARTIN": "Aston Martin",
  "RANGE ROVER": "Range Rover",
};

export function normalizeMake(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, " ")
    .trim();
}

export function displayMake(value: string) {
  const key = normalizeMake(value);
  if (DISPLAY_OVERRIDES[key]) return DISPLAY_OVERRIDES[key];
  const fromCatalog = CAR_BRANDS.find((brand) => normalizeMake(brand) === key);
  if (fromCatalog) return fromCatalog;
  return value
    .toLowerCase()
    .split(/([\s-]+)/)
    .map((part) => (/^[\s-]+$/.test(part) ? part : part.charAt(0).toUpperCase() + part.slice(1)))
    .join("");
}

export function isPassengerMake(value: string) {
  return PASSENGER_MAKES.has(normalizeMake(value));
}

type NhtsaMakesPage = {
  results?: Array<{ make?: string }>;
  meta?: { pagination?: { nextUrl?: string | null; total?: number } };
};

type VpicModels = {
  Results?: Array<{ Model_Name?: string }>;
};

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    next: { revalidate: 60 * 60 * 24 },
    headers: { Accept: "application/json" },
  });
  if (!response.ok) throw new Error(`Vehicle API ${response.status}`);
  return (await response.json()) as T;
}

export async function fetchMakesForYear(year: number) {
  const makes = new Set<string>();
  let url: string | null =
    `https://api.nhtsa.gov/products/vehicle/makes?modelYear=${year}&max=100&offset=0`;

  while (url) {
    const page: NhtsaMakesPage = await fetchJson<NhtsaMakesPage>(url);
    for (const row of page.results ?? []) {
      if (!row.make || !isPassengerMake(row.make)) continue;
      makes.add(displayMake(row.make));
    }
    url = page.meta?.pagination?.nextUrl ?? null;
  }

  return [...makes].sort((a, b) => a.localeCompare(b, "en"));
}

export async function fetchModelsForYearMake(year: number, make: string) {
  const encoded = encodeURIComponent(make.trim());
  const data = await fetchJson<VpicModels>(
    `https://vpic.nhtsa.dot.gov/api/vehicles/GetModelsForMakeYear/make/${encoded}/modelyear/${year}?format=json`,
  );
  const models = new Set<string>();
  for (const row of data.Results ?? []) {
    const name = row.Model_Name?.trim();
    if (name) models.add(name);
  }
  return [...models].sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
}
