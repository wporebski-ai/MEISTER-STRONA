import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  ExternalLink,
  Send,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import type { ApkReleaseInfo } from '../types/showcase';
import {
  fetchLatestApkRelease,
  formatReleaseDatePl,
  submitBetaWaitlistRequest,
} from '../utils/releaseAndWaitlistApi';

export function BetaAndDownloadSection() {
  const [release, setRelease] = useState<ApkReleaseInfo | null>(null);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [emailInvalid, setEmailInvalid] = useState(false);
  const [result, setResult] = useState<{
    ok: boolean;
    status: 'pending' | 'approved' | 'unconfigured' | 'error';
    message: string;
  } | null>(null);

  const emailRef = useRef<HTMLInputElement | null>(null);
  const announcerRef = useRef<HTMLDivElement | null>(null);
  const announceTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let active = true;
    void fetchLatestApkRelease().then((info) => {
      if (active) setRelease(info);
    });
    return () => {
      active = false;
      if (announceTimerRef.current) window.clearTimeout(announceTimerRef.current);
    };
  }, []);

  const syncEmailValidity = (announce: boolean) => {
    const el = emailRef.current;
    if (!el) return;
    const isInvalid = !el.validity.valid && (el.value.length > 0 || announce);
    setEmailInvalid(isInvalid);
    el.setAttribute('aria-invalid', isInvalid ? 'true' : 'false');
    if (isInvalid) {
      el.setAttribute('aria-describedby', 'beta-email-hint beta-email-error');
      if (announce && announcerRef.current) {
        if (announceTimerRef.current) window.clearTimeout(announceTimerRef.current);
        announcerRef.current.textContent = '';
        announceTimerRef.current = window.setTimeout(() => {
          if (announcerRef.current) {
            announcerRef.current.textContent =
              'Adres e-mail konta Google: wpisz poprawny adres w formacie jan.kowalski@gmail.com.';
          }
        }, 400);
      }
    } else {
      el.setAttribute('aria-describedby', 'beta-email-hint');
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      syncEmailValidity(false);
      emailRef.current?.focus();
      return;
    }

    setBusy(true);
    setResult(null);
    const res = await submitBetaWaitlistRequest({ email, name, note });
    setResult(res);
    setBusy(false);
    if (res.ok) {
      setEmail('');
      setName('');
      setNote('');
      setEmailInvalid(false);
      if (emailRef.current) {
        emailRef.current.setAttribute('aria-invalid', 'false');
        emailRef.current.setAttribute('aria-describedby', 'beta-email-hint');
      }
    }
  };

  const publishedDatePl = release ? formatReleaseDatePl(release.publishedAtIso) : null;

  return (
    <section
      id="beta-pobierz"
      className="mx-auto max-w-[1220px] px-4 sm:px-6 py-14 sm:py-20 border-t border-[#2E3340]/70 scroll-mt-16"
    >
      {/* Single polite live region for screen-reader error announcement */}
      <div ref={announcerRef} aria-live="polite" className="visually-hidden" />

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Left card: Always-latest meister.apk download */}
        <div className="rounded-3xl bg-[#1E2129] border border-[#2E3340] p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-11 h-11 rounded-2xl wp-brand-gradient flex items-center justify-center shrink-0">
                <Smartphone className="w-5 h-5 text-[#13151A]" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#FF9F1C]">
                  Aplikacja Android · zawsze aktualna
                </p>
                <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#F8FAFC]">
                  Pobierz najnowsze meister.apk
                </h2>
              </div>
            </div>

            <p className="text-sm text-[#94A3B8] leading-relaxed">
              Stały link poniżej automatycznie wskazuje na najnowszy build z GitHub Releases. Po każdym nowym wydaniu na stronie od razu pojawia się świeża paczka APK — bez ręcznego podmieniania linków.
            </p>

            {/* Live release metadata pill */}
            <div className="rounded-2xl bg-[#13151A] border border-[#2E3340] px-4 py-3 text-xs space-y-1">
              {release?.available ? (
                <>
                  <p className="text-[#FDE68A] font-bold font-mono flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#FF9F1C]" aria-hidden="true" />
                    <span>Najnowsza wersja gotowa do pobrania</span>
                  </p>
                  <p className="text-[#94A3B8] font-mono text-[11px]">
                    {[
                      release.versionTag,
                      publishedDatePl ? `wydano ${publishedDatePl}` : null,
                      release.sizeMb ? `${release.sizeMb} MB` : null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-[#F8FAFC] font-semibold">
                    Stały kanał wydań podpięty pod Release
                  </p>
                  <p className="text-[#94A3B8] font-mono text-[11px]">
                    {release?.repo ?? 'wporebski-ai/MEISTER-STRONA'} · /releases/latest/download/meister.apk
                  </p>
                </>
              )}
            </div>

            <ol className="text-xs text-[#94A3B8] space-y-2 list-decimal list-inside bg-[#13151A]/75 border border-[#2E3340]/80 rounded-2xl p-4">
              <li>
                Pobierz i zainstaluj <strong className="text-[#F8FAFC]">meister.apk</strong> na Androidzie (zezwól na instalację z tego źródła).
              </li>
              <li>
                Zaloguj się tym samym <strong className="text-[#F8FAFC]">kontem Google</strong>, które zapisałeś na listę Beta.
              </li>
              <li>
                W zakładce <strong className="text-[#F8FAFC]">Ustawienia</strong> kliknij 5 zgód „Gotowość telefonu 5/5” i sparuj guzik Zello BLE.
              </li>
            </ol>
          </div>

          <div className="space-y-2.5">
            <a
              href={
                release?.downloadUrl ??
                'https://github.com/wporebski-ai/MEISTER-STRONA/releases/latest/download/meister.apk'
              }
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[48px] px-5 rounded-2xl wp-brand-gradient text-sm font-bold inline-flex items-center justify-center gap-2 hover:opacity-95 transition-opacity"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Pobierz meister.apk (najnowsza wersja)</span>
            </a>
            <div className="flex items-center justify-between text-[11px] text-[#94A3B8] px-1">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#FF9F1C]" aria-hidden="true" />
                <span>Bezpieczna bramka Beta (0 zł dla nieznanych kont)</span>
              </span>
              {release?.releasePageUrl && (
                <a
                  href={release.releasePageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-[#FF9F1C]"
                >
                  <span>Wydania</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Right card: Beta Waitlist -> Firebase Firestore via Cloud Run */}
        <div className="rounded-3xl bg-[#1E2129] border border-[#2E3340] p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div className="space-y-2">
            <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#FF9F1C]">
              Zamknięte testy Beta · 5 miejsc
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#F8FAFC]">
              Zapisz się na dostęp do testów
            </h2>
            <p className="text-sm text-[#94A3B8] leading-relaxed">
              Na stronie wyżej klikasz gotowe scenki pokazowe (bez AI). Aby mówić swobodnie własnym głosem do prawdziwego mózgu Meistra — zapisz się na testy Beta; zgłoszenie zapisze się w <strong className="text-[#F8FAFC]">Firebase Firestore</strong>.
            </p>
          </div>

          <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-3.5">
            <div>
              <label htmlFor="beta-email" className="block text-xs font-bold text-[#F8FAFC]">
                Adres e-mail konta Google (wymagany)
              </label>
              <span id="beta-email-hint" className="block text-[11px] text-[#94A3B8] mb-1.5">
                Format: jan.kowalski@gmail.com — tym kontem zalogujesz się w aplikacji.
              </span>
              <input
                ref={emailRef}
                id="beta-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                aria-invalid="false"
                aria-describedby="beta-email-hint"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailInvalid) syncEmailValidity(false);
                }}
                onBlur={() => syncEmailValidity(true)}
                placeholder="marek.bruk@gmail.com"
                className="beta-input w-full min-h-[44px] rounded-xl px-3.5 text-sm"
              />
              <div id="beta-email-error" className="beta-error-msg">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Wpisz poprawny adres e-mail w formacie jan.kowalski@gmail.com.</span>
              </div>
            </div>

            <div>
              <label htmlFor="beta-name" className="block text-xs font-bold text-[#F8FAFC] mb-1">
                Imię / firma (opcjonalnie)
              </label>
              <input
                id="beta-name"
                name="name"
                type="text"
                maxLength={80}
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Np. Marek · Bruk-Bud"
                className="beta-input w-full min-h-[42px] rounded-xl px-3.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="beta-note" className="block text-xs font-bold text-[#F8FAFC] mb-1">
                Branża i telefon (opcjonalnie)
              </label>
              <textarea
                id="beta-note"
                name="note"
                rows={2}
                maxLength={240}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Np. ogrody i kostka, Android 14, mam słuchawkę BT"
                className="beta-input w-full rounded-xl px-3.5 py-2.5 text-sm resize-none"
              />
            </div>

            {result && (
              <div
                role="status"
                className={`rounded-xl border px-3.5 py-2.5 text-xs flex items-start gap-2 ${
                  result.ok
                    ? 'bg-[#FF9F1C]/15 border-[#FF9F1C]/50 text-[#FDE68A]'
                    : result.status === 'unconfigured'
                      ? 'bg-[#252932] border-[#FF9F1C]/40 text-[#F8FAFC]'
                      : 'bg-rose-500/12 border-rose-500/40 text-rose-200'
                }`}
              >
                {result.ok ? (
                  <CheckCircle2 className="w-4 h-4 text-[#FF9F1C] shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <span>{result.message}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full min-h-[48px] px-5 rounded-2xl wp-brand-gradient text-sm font-bold inline-flex items-center justify-center gap-2 disabled:opacity-55 cursor-pointer hover:opacity-95 transition-opacity"
            >
              <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{busy ? 'Wysyłanie do Firebase...' : 'Wyślij zgłoszenie na Betę'}</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
