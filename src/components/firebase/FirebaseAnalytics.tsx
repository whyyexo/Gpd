"use client";

import { getFirebaseApp } from "@/lib/firebase/client";
import { getAnalytics, isSupported } from "firebase/analytics";
import { useEffect } from "react";

export function FirebaseAnalytics() {
  useEffect(() => {
    const app = getFirebaseApp();
    if (!app) return;
    void isSupported().then((ok) => {
      if (ok) getAnalytics(app);
    });
  }, []);

  return null;
}
