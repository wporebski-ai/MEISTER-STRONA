import { BellRing, ClipboardList, Mic } from 'lucide-react';

const SIMPLE_BENEFITS = [
  {
    id: 'ben-talk',
    icon: Mic,
    title: 'Mówisz w biegu',
    text: 'Dyktujesz jak do kumpla w słuchawce lub aucie — bez wyjmowania telefonu z kieszeni.',
  },
  {
    id: 'ben-lists',
    icon: ClipboardList,
    title: 'On układa listy',
    text: 'Sam wpisuje zakupy, obmiary, stoper i notatki pod właściwego klienta, bez mokrych kartek.',
  },
  {
    id: 'ben-alerts',
    icon: BellRing,
    title: 'Ostrzega na czas',
    text: 'Pilnuje terminów, pogody na beton i przypomina rano, co jeszcze trzeba kupić.',
  },
] as const;

export function SimpleHowItWorksSection() {
  return (
    <section
      aria-label="Jak działa Meister w trzech krokach"
      className="mx-auto max-w-[1140px] px-4 sm:px-6 py-12 sm:py-16 border-t border-[#2E3340]/70"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {SIMPLE_BENEFITS.map(({ id, icon: Icon, title, text }) => (
          <article
            key={id}
            className="rounded-3xl bg-[#1E2129] border border-[#2E3340] p-6 space-y-3"
          >
            <span className="w-11 h-11 rounded-2xl wp-brand-gradient flex items-center justify-center">
              <Icon className="w-5 h-5 text-[#13151A]" aria-hidden="true" />
            </span>
            <h2 className="font-display text-xl font-extrabold text-[#F8FAFC]">{title}</h2>
            <p className="text-sm text-[#94A3B8] leading-relaxed">{text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
