import { ContactPage } from "@/components/contact/ContactPage";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Une question sur nos services, formations ou événements ? Écrivez à Passiondynamik à Saint-Hyacinthe.",
};

export default async function CompanyContactPage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string }>;
}) {
  const params = await searchParams;
  return <ContactPage initialTopic={params.topic} />;
}
