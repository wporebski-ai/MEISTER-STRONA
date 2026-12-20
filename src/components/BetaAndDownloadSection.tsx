import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  ExternalLink,
  Send,
  Smartphone,
} from 'lucide-react';
import type { ApkReleaseInfo } from '../types/showcase';
import {
  buildWaitlistNote,
  fetchLatestApkRelease,
  formatReleaseDatePl,
  submitBetaWaitlistRequest,
} from '../utils/releaseAndWaitlistApi';

type UsageType = 'firma' | 'prywatnie';

const USAGE_OPTIONS: Array<{ id: UsageType; label: string }> = [
  { id: 'firma', label: '🏗️ Do firmy' },
  { id: 'prywatnie', label: '🏡 Prywatnie' },
];

export function BetaAndDownloadSection() {
  const [release, setRelease] = useState<ApkReleaseInfo | null>(null);
  const [email, setEmail] = useState('');
  const [usage, setUsage] = useState<UsageType | null>(null);
  const [description, setDescription] = useState('');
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
    const res = await submitBetaWaitlistRequest({
      email,
      note: buildWaitlistNote(usage, description),
    });
    setResult(res);
    setBusy(false);
    if (res.ok) {
      setEmail('');
      setUsage(null);
      setDescription('');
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
      className="mx-auto max-w-[1140px] px-4 sm:px-6 py-12 sm:py-16 border-t border-[#2E3340]/70 scroll-mt-16"
    >
      {/* Single polite live region for screen-reader error announcement */}
      <div ref={announcerRef} aria-live="polite" className="visually-hidden" />

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Left card: Simple 1-field Beta signup */}
        <div className="rounded-3xl bg-[#1E2129] border border-[#FF9F1C]/40 p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div className="space-y-2.5">
            <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#FF9F1C]">
              Zamknięte testy · prawdziwe AI
            </p>
            <h2 className="font-display text-2xl font-extrabold text-[#F8FAFC]">
              Chcesz mówić własnym głosem? Dołącz do testów
            </h2>
            <p className="text-sm text-[#94A3B8] leading-relaxed">
              Na stronie wyżej odtwarzasz gotowe nagrania pokazowe. Zostaw swój adres Gmail — dodamy Cię do zamkniętej listy testerów pełnej aplikacji.
            </p>
          </div>

          <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-3.5">
            <div>
              <label htmlFor="beta-email" className="block text-sm font-bold text-[#F8FAFC]">
                Twój e-mail konta Google
              </label>
              <span id="beta-email-hint" className="block text-xs text-[#94A3B8] mt-0.5 mb-2">
                Tym kontem zalogujesz się później w aplikacji na Androidzie.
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
                placeholder="marek.kowalski@gmail.com"
                className="beta-input w-full min-h-[48px] rounded-2xl px-4 text-sm sm:text-base"
              />
              <div id="beta-email-error" className="beta-error-msg">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Wpisz poprawny adres e-mail w formacie jan.kowalski@gmail.com.</span>
              </div>
            </div>

            <fieldset className="space-y-2">
              <legend className="block text-sm font-bold text-[#F8FAFC]">
                Do czego chcesz używać Meistra?{' '}
                <span className="font-normal text-[#94A3B8]">(opcjonalnie)</span>
              </legend>
              <div className="grid grid-cols-2 gap-2">
                {USAGE_OPTIONS.map((opt) => {
                  const selected = usage === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setUsage(selected ? null : opt.id)}
                      className={`min-h-[44px] rounded-2xl border text-sm font-bold cursor-pointer transition-colors ${
                        selected
                          ? 'bg-[#FF9F1C]/18 border-[#FF9F1C] text-[#FDE68A]'
                          : 'bg-[#13151A] border-[#2E3340] text-[#F8FAFC] hover:border-[#FF9F1C]/55'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              <label htmlFor="beta-description" className="visually-hidden">
                Czym się zajmujesz
              </label>
              <textarea
                id="beta-description"
                name="description"
                rows={2}
                maxLength={200}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Czym się zajmujesz? Np. kostka i ogrody, 3 osoby w ekipie / remont domu po godzinach"
                className="beta-input w-full rounded-2xl px-4 py-3 text-sm resize-none"
              />
            </fieldset>

            {result && (
              <div
                role="status"
                className={`rounded-2xl border px-3.5 py-2.5 text-xs sm:text-[13px] flex items-start gap-2 ${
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
              className="w-full min-h-[52px] px-5 rounded-2xl wp-brand-gradient text-sm sm:text-base font-extrabold inline-flex items-center justify-center gap-2 disabled:opacity-55 cursor-pointer hover:opacity-95 transition-opacity"
            >
              <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{busy ? 'Zapisywanie...' : 'Zapisz mnie do testów'}</span>
            </button>
          </form>
        </div>

        {/* Right card: Always-latest meister.apk download */}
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
              Ten link zawsze pobiera najnowszą wersję <strong className="text-[#F8FAFC]">meister.apk</strong>. Po wydaniu aktualizacji świeża wersja pojawia się tu automatycznie.
            </p>

            {release?.available && (
              <div className="rounded-2xl bg-[#13151A] border border-[#2E3340] px-4 py-3 text-xs space-y-0.5">
                <p className="text-[#FDE68A] font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#FF9F1C]" aria-hidden="true" />
                  <span>Najnowsza wersja gotowa</span>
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
              </div>
            )}

            <ol className="text-xs sm:text-[13px] text-[#94A3B8] space-y-2 list-decimal list-inside bg-[#13151A]/75 border border-[#2E3340]/80 rounded-2xl p-4">
              <li>Pobierz i zainstaluj plik <strong className="text-[#F8FAFC]">meister.apk</strong> na Androidzie.</li>
              <li>Zaloguj się kontem Google zapisanym na listę testów.</li>
              <li>Potwierdź 5 krótkich zgód na ekranie startowym i gotowe.</li>
            </ol>
          </div>

          <div className="space-y-2">
            {release?.available ? (
              <a
                href={release.downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[52px] px-5 rounded-2xl bg-[#252932] border border-[#FF9F1C]/65 hover:bg-[#FF9F1C]/15 text-[#FDE68A] text-sm sm:text-base font-extrabold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Download className="w-4 h-4 shrink-0 text-[#FF9F1C]" aria-hidden="true" />
                <span>Pobierz meister.apk</span>
              </a>
            ) : (
              <div
                role="status"
                className="w-full min-h-[52px] px-5 py-3 rounded-2xl bg-[#13151A] border border-dashed border-[#2E3340] text-[#94A3B8] text-sm font-semibold flex items-center justify-center gap-2 text-center"
              >
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {release === null
                    ? 'Sprawdzam najnowszą wersję...'
                    : 'Plik pojawi się tu wkrótce — najpierw zapisz się do testów obok.'}
                </span>
              </div>
            )}

            {release?.available && release.releasePageUrl && (
              <div className="flex justify-end px-1">
                <a
                  href={release.releasePageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-[#94A3B8] hover:text-[#FF9F1C] inline-flex items-center gap-1"
                >
                  <span>Historia wydań</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
