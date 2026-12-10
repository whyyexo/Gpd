import { BubbleButton } from "@/components/ui/BubbleButton";
import Image from "next/image";

export function CalendrierSection() {
  return (
    <section className="bg-black px-3 pt-10 pb-14 sm:px-5 sm:pt-14 sm:pb-20">
      <div className="mx-auto w-full max-w-[1400px]">
        <div
          data-reveal
          className="relative aspect-[2/1] overflow-hidden rounded-2xl sm:rounded-3xl"
        >
          <Image
            src="/events/calendrier-avent.jpg"
            alt="Calendrier de l'Avent Groupe Passion Dynamik"
            fill
            unoptimized
            sizes="100vw"
            className="object-cover object-center"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent sm:from-black/45"
          />

          <div className="absolute inset-x-0 bottom-0 flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-end sm:justify-between sm:gap-6 sm:p-8 md:p-10">
            <div className="max-w-xl">
              <h2 className="text-[2rem] font-semibold tracking-[-0.035em] text-white sm:text-[2.6rem] md:text-[3rem]">
                Calendrier de l&apos;Avent
              </h2>
              <p className="mt-2 text-[15px] font-normal tracking-[-0.01em] text-white/85 sm:text-[17px]">
                C&apos;est gratuit. Participez et tentez de gagner des prix.
              </p>
            </div>

            <BubbleButton href="/events/calendrier" variant="inverse">
              Participer
            </BubbleButton>
          </div>
        </div>
      </div>
    </section>
  );
}
