import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  ExternalLink,
  Globe,
  MapPin,
  Smartphone,
} from 'lucide-react';
import type { EcosystemReleasesInfo } from '../types/showcase';
import {
  SZKLANY_SILNIK_WEB_URL,
  fetchLatestEcosystemReleases,
  formatReleaseDatePl,
} from '../utils/releaseAndWaitlistApi';
import { BetaSignupCard } from './BetaSignupCard';

export function BetaAndDownloadSection() {
  const [releases, setReleases] = useState<EcosystemReleasesInfo | null>(null);
  const [accessAcknowledged, setAccessAcknowledged] = useState(false);
  const [accessWarningPulse, setAccessWarningPulse] = useState(false);
  const acknowledgeRef = useRef<HTMLInputElement | null>(null);
  const pulseTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let active = true;
    void fetchLatestEcosystemReleases().then((info) => {
      if (active) setReleases(info);
    });
    return () => {
      active = false;
      if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
    };
  }, []);

  /** Blocks APK downloads until the visitor confirms they understand the Gmail approval rule. */
  const handleDownloadClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (accessAcknowledged) return;
    e.preventDefault();
    setAccessWarningPulse(true);
    acknowledgeRef.current?.focus();
    if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
    pulseTimerRef.current = window.setTimeout(() => setAccessWarningPulse(false), 2600);
  };

  const meister = releases?.meister ?? null;
  const dzialka = releases?.dzialka ?? null;
  const silnikUrl = releases?.silnikUrl ?? SZKLANY_SILNIK_WEB_URL;
  const meisterDatePl = meister ? formatReleaseDatePl(meister.publishedAtIso) : null;
  const dzialkaDatePl = dzialka ? formatReleaseDatePl(dzialka.publishedAtIso) : null;

  return (
    <section
      id="beta-pobierz"
      className="mx-auto max-w-[1140px] px-4 sm:px-6 py-12 sm:py-16 border-t border-[#2E3340]/70 scroll-mt-16"
    >
      <div className="grid lg:grid-cols-2 gap-6">
        <BetaSignupCard />

        {/* Right card: Always-latest Meister.apk download + discrete ecosystem companions */}
        <div className="rounded-3xl bg-[#1E2129] border border-[#2E3340] p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-11 h-11 rounded-2xl bg-[#13151A] border border-[#FF9F1C]/45 flex items-center justify-center shrink-0">
                <Smartphone className="w-5 h-5 text-[#FF9F1C]" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#94A3B8]">
                  Masz już zaproszenie?
                </p>
                <h2 className="font-display text-2xl font-extrabold text-[#F8FAFC]">
                  Pobierz aplikację na Androida
                </h2>
              </div>
            </div>

            <p className="text-sm text-[#94A3B8] leading-relaxed">
              Bezpośrednie pobranie najnowszej wersji <strong className="text-[#F8FAFC]">Meister.apk</strong>.
              Aplikacja działa wyłącznie dla <strong className="text-[#F8FAFC]">zatwierdzonych kont Google</strong>.
            </p>

            {meister?.available && (
              <div className="rounded-2xl bg-[#13151A] border border-[#2E3340] px-4 py-3 text-xs space-y-0.5">
                <p className="text-[#FDE68A] font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#FF9F1C]" aria-hidden="true" />
                  <span>Najnowsza wersja Meister.apk gotowa</span>
                </p>
                {(meisterDatePl || meister.sizeMb) && (
                  <p className="text-[#94A3B8] font-mono text-[11px]">
                    {[
                      meisterDatePl ? `Wersja: ${meisterDatePl}` : null,
                      meister.sizeMb ? `${meister.sizeMb} MB` : null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                )}
              </div>
            )}

            <ol className="text-xs sm:text-[13px] text-[#94A3B8] space-y-2">
              <li className="flex gap-2.5 rounded-2xl bg-[#13151A]/75 border border-[#2E3340]/80 px-4 py-3">
                <span className="font-mono font-bold text-[#FF9F1C]">1.</span>
                <span>
                  Zapisz swój Gmail w formularzu obok i poczekaj na <strong className="text-[#F8FAFC]">zatwierdzenie</strong>.
                </span>
              </li>
              <li
                className={`rounded-2xl border-2 px-4 py-3.5 space-y-2.5 transition-colors ${
                  accessAcknowledged
                    ? 'bg-[#FF9F1C]/8 border-[#FF9F1C]/45'
                    : 'bg-[#FF9F1C]/14 border-[#FF9F1C]'
                } ${accessWarningPulse ? 'spotlight-ring' : ''}`}
              >
                <p className="flex gap-2.5 text-[13px] sm:text-sm text-[#FDE68A]">
                  <AlertTriangle className="w-5 h-5 text-[#FF9F1C] shrink-0" aria-hidden="true" />
                  <span>
                    <strong className="text-[#F8FAFC]">Ważne:</strong> bez zatwierdzonego adresu Gmail aplikacja
                    się zainstaluje, ale <strong className="text-[#F8FAFC]">nic nie zrobi</strong> — po zalogowaniu
                    zobaczysz tylko ekran „czekasz na dostęp”.
                  </span>
                </p>
                <label className="flex items-center gap-2.5 cursor-pointer text-[13px] font-semibold text-[#F8FAFC] pl-7">
                  <input
                    ref={acknowledgeRef}
                    type="checkbox"
                    checked={accessAcknowledged}
                    onChange={(e) => {
                      setAccessAcknowledged(e.target.checked);
                      if (e.target.checked) setAccessWarningPulse(false);
                    }}
                    className="meister-branded-control w-5 h-5 shrink-0 cursor-pointer"
                  />
                  <span>Rozumiem — mój Gmail jest już zatwierdzony</span>
                </label>
              </li>
              <li className="flex gap-2.5 rounded-2xl bg-[#13151A]/75 border border-[#2E3340]/80 px-4 py-3">
                <span className="font-mono font-bold text-[#FF9F1C]">3.</span>
                <span>
                  Zainstaluj, zaloguj się <strong className="text-[#F8FAFC]">tym samym kontem Google</strong> i włącz
                  uprawnienia na ekranie startowym.
                </span>
              </li>
            </ol>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl bg-[#13151A]/90 border border-[#FF9F1C]/35 p-3.5 space-y-2.5">
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-[#F8FAFC] flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-[#FF9F1C] shrink-0" aria-hidden="true" />
                  <span>Meister (Android .apk)</span>
                </p>
                <p className="text-[11px] font-mono text-[#FDE68A]/90 mt-0.5">
                  {releases === null
                    ? 'Sprawdzam datę wydania…'
                    : meisterDatePl || meister?.sizeMb
                      ? [
                          meisterDatePl ? `Wersja: ${meisterDatePl}` : null,
                          meister?.sizeMb ? `${meister.sizeMb} MB` : null,
                        ]
                          .filter(Boolean)
                          .join(' · ')
                      : 'Najnowsze wydanie gotowe do pobrania'}
                </p>
              </div>
              {meister?.available ? (
                <a
                  href={meister.downloadUrl}
                  download="Meister.apk"
                  onClick={handleDownloadClick}
                  aria-disabled={!accessAcknowledged}
                  className={`w-full min-h-[52px] px-5 rounded-2xl border text-sm sm:text-base font-extrabold inline-flex items-center justify-center gap-2 transition-colors ${
                    accessAcknowledged
                      ? 'bg-[#252932] border-[#FF9F1C]/65 hover:bg-[#FF9F1C]/15 text-[#FDE68A]'
                      : 'bg-[#13151A] border-[#2E3340] text-[#94A3B8] cursor-not-allowed'
                  }`}
                >
                  <Download className="w-4 h-4 shrink-0 text-[#FF9F1C]" aria-hidden="true" />
                  <span>
                    {accessAcknowledged ? 'Pobierz Meister.apk' : 'Zaznacz najpierw „Rozumiem” wyżej'}
                  </span>
                </a>
              ) : (
                <div
                  role="status"
                  className="w-full min-h-[52px] px-5 py-3 rounded-2xl bg-[#13151A] border border-dashed border-[#2E3340] text-[#94A3B8] text-sm font-semibold flex items-center justify-center gap-2 text-center"
                >
                  <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    {releases === null
                      ? 'Sprawdzam najnowszą wersję...'
                      : 'Plik pojawi się tu wkrótce — najpierw zapisz się do testów obok.'}
                  </span>
                </div>
              )}
            </div>

            {/* Discrete ecosystem companion box: 3D działka (.apk) + Szklany Silnik (Web) */}
            <div className="border-t border-[#2E3340] pt-4 space-y-2.5">
              <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#94A3B8]">
                Pełny ekosystem Teczki Budowy (dla zatwierdzonych kont)
              </p>

              <div className="rounded-2xl bg-[#13151A]/80 border border-[#2E3340]/90 p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-[#F8FAFC] flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" aria-hidden="true" />
                    <span>3D działka (Android .apk)</span>
                  </p>
                  <p className="text-[11px] text-[#94A3B8] mt-0.5 leading-snug">
                    Pomiar działki z GPS, makieta 3D i wizualizacje ogrodu
                  </p>
                  {dzialka?.available && (dzialkaDatePl || dzialka.sizeMb) && (
                    <p className="text-[11px] font-mono text-[#BAE6FD] mt-1">
                      {[
                        dzialkaDatePl ? `Wersja: ${dzialkaDatePl}` : null,
                        dzialka.sizeMb ? `${dzialka.sizeMb} MB` : null,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  )}
                </div>
                {dzialka?.available ? (
                  <a
                    href={dzialka.downloadUrl}
                    download="dzialka-3d.apk"
                    onClick={handleDownloadClick}
                    aria-disabled={!accessAcknowledged}
                    className={`shrink-0 min-h-[38px] px-3.5 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors ${
                      accessAcknowledged
                        ? 'bg-[#1E293B] border-[#38BDF8]/50 hover:bg-[#38BDF8]/15 text-[#E0F2FE]'
                        : 'bg-[#13151A] border-[#2E3340] text-[#64748B] cursor-not-allowed'
                    }`}
                  >
                    <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Pobierz 3D działka.apk</span>
                  </a>
                ) : (
                  <span className="shrink-0 text-[11px] text-[#64748B] font-semibold">
                    {releases === null ? 'Sprawdzam...' : 'W przygotowaniu'}
                  </span>
                )}
              </div>

              <div className="rounded-2xl bg-[#13151A]/80 border border-[#2E3340]/90 p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-[#F8FAFC] flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-[#34D399] shrink-0" aria-hidden="true" />
                    <span>Szklany Silnik (Web · Biuro)</span>
                  </p>
                  <p className="text-[11px] text-[#94A3B8] mt-0.5 leading-snug">
                    Kosztorysy, oferty PDF i zarządzanie Teczkami w przeglądarce
                  </p>
                </div>
                <a
                  href={silnikUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 min-h-[38px] px-3.5 rounded-xl border border-[#34D399]/45 bg-[#0F2922] hover:bg-[#13382E] text-[#D1FAE5] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>Otwórz Szklany Silnik</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
