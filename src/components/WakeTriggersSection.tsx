import { useState } from 'react';
import { motion } from 'motion/react';
import { Radio } from 'lucide-react';

interface WakeTriggerCardItem {
  id: string;
  number: string;
  badge: string;
  title: string;
  subtitle: string;
  description: string;
  tip?: string;
  imageUrl: string;
  imageAlt: string;
}

const WAKE_TRIGGERS: readonly WakeTriggerCardItem[] = [
  {
    id: 'trigger-phone',
    number: '01',
    badge: 'Masz od razu · 0 zł',
    title: 'Boczny przycisk telefonu',
    subtitle: 'Cyfrowy asystent na telefonie',
    description:
      'Ustawiasz Meistra jako domyślnego asystenta Androida. Przytrzymujesz boczny przycisk telefonu i od razu mówisz — bez szukania ikonki na ekranie.',
    imageUrl: '/assets/triggers/trigger-phone-side.jpg',
    imageAlt: 'Telefon z podświetlonym bocznym przyciskiem wywołującym cyfrowego asystenta',
  },
  {
    id: 'trigger-ptt',
    number: '02',
    badge: 'Jak krótkofalówka',
    title: 'Przycisk BLE PTT',
    subtitle: 'Działa jak przycisk krótkofalówki',
    description:
      'Przypinasz na pasek, kurtkę lub kierownicę i naciskasz nawet w grubej rękawicy. Krótki klik — mówisz zdanie, przytrzymanie — nie ucina na pauzach, dwuklik — czyta powiadomienia.',
    imageUrl: '/assets/triggers/trigger-ble-ptt.jpg',
    imageAlt: 'Okrągły przycisk BLE PTT na pasku z falami sygnału głosowego',
  },
  {
    id: 'trigger-headset',
    number: '03',
    badge: 'Wszystko w jednym',
    title: 'Słuchawka Bluetooth z przyciskiem',
    subtitle: 'Przycisk, głośnik i mikrofon na uchu',
    description:
      'Wszystko w jednym — klikasz przycisk na uchu, a telefon cały dzień siedzi zamknięty w kieszeni.',
    tip: 'Zalecamy słuchawkę z dobrym mikrofonem (szczególnie przy głośnych maszynach i na wietrze).',
    imageUrl: '/assets/triggers/trigger-bt-headset.jpg',
    imageAlt: 'Słuchawka Bluetooth na ucho z podświetlonym przyciskiem rozmowy',
  },
];

/**
 * 3 rising, interactive hardware trigger cards showing how a contractor wakes
 * Meister hands-free without unlocking the phone screen.
 */
export function WakeTriggersSection() {
  const [liftedId, setLiftedId] = useState<string | null>(null);

  return (
    <section
      id="czym-wlaczasz"
      aria-labelledby="wake-triggers-heading"
      className="mx-auto max-w-[1140px] px-4 sm:px-6 py-12 sm:py-16 border-t border-[#2E3340]/70 scroll-mt-16"
    >
      <div className="max-w-2xl mb-8 space-y-2">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FF9F1C]/15 border border-[#FF9F1C]/40 text-[11px] font-bold text-[#FDE68A]">
          <Radio className="w-3.5 h-3.5 text-[#FF9F1C]" aria-hidden="true" />
          <span>3 sposoby wybudzania · bez patrzenia w ekran</span>
        </span>
        <h2
          id="wake-triggers-heading"
          className="font-display text-2xl sm:text-3xl font-extrabold text-[#F8FAFC]"
        >
          Czym włączasz Meistra w trakcie roboty?
        </h2>
        <p className="text-sm sm:text-base text-[#94A3B8] leading-relaxed">
          Wybierasz to, co masz akurat pod ręką — sam telefon, osobny przycisk jak w krótkofalówce albo słuchawkę na uchu.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {WAKE_TRIGGERS.map((item, idx) => {
          const isLifted = liftedId === item.id;
          return (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.42, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
              onClick={() => setLiftedId((cur) => (cur === item.id ? null : item.id))}
              className={`trigger-card group rounded-3xl border p-5 sm:p-6 flex flex-col justify-between gap-5 cursor-pointer ${
                isLifted
                  ? 'is-lifted bg-[#252932] border-[#FF9F1C] shadow-[0_22px_48px_rgba(0,0,0,0.68),0_0_28px_rgba(255,159,28,0.2)]'
                  : 'bg-[#1E2129] border-[#2E3340] hover:bg-[#252932]/90 hover:border-[#FF9F1C]/75 hover:shadow-[0_22px_48px_rgba(0,0,0,0.65),0_0_24px_rgba(255,159,28,0.16)]'
              }`}
            >
              <div className="space-y-4">
                {/* Top row: number + pill badge */}
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[#FF9F1C]">
                    {item.number}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#13151A] border border-[#FF9F1C]/40 text-[11px] font-bold text-[#FDE68A]">
                    {item.badge}
                  </span>
                </div>

                {/* Pure black artwork stage with soft vignette & dual-tone ambient glow */}
                <div className="relative rounded-2xl bg-[#020304] border border-[#2E3340]/85 overflow-hidden aspect-square max-h-[230px] mx-auto w-full flex items-center justify-center">
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
                      isLifted ? 'opacity-100' : 'opacity-55 group-hover:opacity-100'
                    }`}
                    style={{
                      background:
                        'radial-gradient(circle at 50% 52%, rgba(52, 211, 153, 0.16) 0%, rgba(255, 159, 28, 0.08) 42%, transparent 72%)',
                    }}
                  />
                  <div className="trigger-card-art relative w-[86%] h-[86%] flex items-center justify-center">
                    <img
                      src={item.imageUrl}
                      alt={item.imageAlt}
                      width={320}
                      height={320}
                      loading="lazy"
                      decoding="async"
                      className="trigger-card-img w-full h-full object-contain select-none"
                    />
                  </div>
                </div>

                {/* Copy */}
                <div className="space-y-1.5 pt-1">
                  <p className="text-xs font-mono font-bold uppercase tracking-wider text-[#FF9F1C]">
                    {item.subtitle}
                  </p>
                  <h3 className="font-display text-xl font-extrabold text-[#F8FAFC] leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#94A3B8] leading-relaxed">{item.description}</p>
                </div>
              </div>

              {item.tip && (
                <p className="rounded-2xl bg-[#13151A] border border-[#FF9F1C]/35 px-3.5 py-2.5 text-xs text-[#FDE68A] leading-relaxed">
                  <strong className="text-[#FF9F1C]">Wskazówka:</strong> {item.tip}
                </p>
              )}
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
