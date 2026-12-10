"use client";

import { useEffect, useState } from "react";

function partsUntil(isoDate: string) {
  const [year, month, day] = isoDate.split("-").map(Number);
  const target = new Date(year, month - 1, day, 9, 0, 0, 0);
  const diff = Math.max(0, target.getTime() - Date.now());
  const totalMinutes = Math.floor(diff / 60_000);
  return {
    days: Math.floor(totalMinutes / (60 * 24)),
    hours: Math.floor((totalMinutes % (60 * 24)) / 60),
    minutes: totalMinutes % 60,
  };
}

export function FormationCountdown({
  date,
  locale,
}: {
  date: string;
  locale: "fr" | "en";
}) {
  const [parts, setParts] = useState(() => partsUntil(date));
  const en = locale === "en";

  useEffect(() => {
    const tick = () => setParts(partsUntil(date));
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, [date]);

  const cells = [
    { value: parts.days, label: en ? "days" : "jours" },
    { value: parts.hours, label: en ? "hours" : "heures" },
    { value: parts.minutes, label: en ? "min" : "min" },
  ];

  return (
    <div className="mt-8">
      <p className="text-[12px] font-medium tracking-[0.14em] text-white/50 uppercase">
        {en ? "Next training" : "Prochaine formation"}
      </p>
      <div className="mt-3 flex gap-3">
        {cells.map((cell) => (
          <div
            key={cell.label}
            className="min-w-[4.5rem] rounded-2xl border border-white/15 bg-white/10 px-3 py-3 text-center backdrop-blur-md"
          >
            <p className="text-[1.7rem] leading-none font-semibold tracking-[-0.04em] tabular-nums">
              {String(cell.value).padStart(2, "0")}
            </p>
            <p className="mt-1 text-[11px] tracking-[0.08em] text-white/55 uppercase">{cell.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
