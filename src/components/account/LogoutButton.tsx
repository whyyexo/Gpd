"use client";

import { useI18n } from "@/components/i18n/LocaleProvider";
import { BubbleButton } from "@/components/ui/BubbleButton";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function LogoutButton() {
  const { t } = useI18n();
  const router = useRouter();
  const [pending, setPending] = useState(false);

  return (
    <BubbleButton
      type="button"
      variant="secondary"
      disabled={pending}
      onClick={() => {
        setPending(true);
        void fetch("/api/account", { method: "DELETE" }).then(() => {
          router.replace("/");
          router.refresh();
        });
      }}
    >
      {t("account.logout")}
    </BubbleButton>
  );
}
