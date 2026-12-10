/**
 * Portfolio stub — outbound mail (Resend / SMTP) is proprietary and omitted.
 */
import { PROPRIETARY_OMITTED } from "@/lib/proprietary";

export type MailPayload = {
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
};

export function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export async function sendCompanyMail(_payload: MailPayload): Promise<boolean> {
  void PROPRIETARY_OMITTED;
  return false;
}
