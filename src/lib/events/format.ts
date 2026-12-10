export function formatEventRange(date: string, endDate: string, locale: "fr" | "en") {
  const start = new Date(`${date}T12:00:00`);
  const end = new Date(`${endDate}T12:00:00`);
  const fmt = new Intl.DateTimeFormat(locale === "en" ? "en-CA" : "fr-CA", {
    day: "numeric",
    month: "long",
  });
  if (date === endDate) return fmt.format(start);
  return `${fmt.format(start)} – ${fmt.format(end)}`;
}

export function todayInToronto() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Toronto",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}
