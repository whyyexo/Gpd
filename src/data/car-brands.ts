import { slugify } from "@/lib/projects/slug";

export const CAR_BRANDS = [
  "Alfa Romeo",
  "Aston Martin",
  "Audi",
  "Bentley",
  "BMW",
  "Cadillac",
  "Chevrolet",
  "Chrysler",
  "Dodge",
  "Ferrari",
  "Ford",
  "Genesis",
  "Honda",
  "Hyundai",
  "Jaguar",
  "Jeep",
  "Kia",
  "Lamborghini",
  "Land Rover",
  "Lexus",
  "Lincoln",
  "Maserati",
  "Mazda",
  "McLaren",
  "Mercedes-Benz",
  "Nissan",
  "Porsche",
  "Range Rover",
  "Rolls-Royce",
  "Subaru",
  "Tesla",
  "Toyota",
  "Volkswagen",
  "VinFast",
  "Volvo",
] as const;

export type CarBrand = (typeof CAR_BRANDS)[number];

export function isCatalogBrand(brand: string) {
  return (CAR_BRANDS as readonly string[]).includes(brand);
}

export function brandFromSlug(slug: string) {
  return CAR_BRANDS.find((brand) => slugify(brand) === slug) ?? null;
}

export function brandHref(brand: string) {
  return `/projets/marque/${slugify(brand)}`;
}

export function voirPlusLabel(brand: string, locale: "fr" | "en" = "fr") {
  if (locale === "en") return `More ${brand}`;
  const elide = /^[aeiouyàâäéèêëîïôöùûü]/i.test(brand);
  return elide ? `Voir plus d’${brand}` : `Voir plus de ${brand}`;
}
