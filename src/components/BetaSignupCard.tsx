import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, HardHat, House, LogOut, Send } from 'lucide-react';
import { buildWaitlistNote, submitBetaWaitlistRequest } from '../utils/releaseAndWaitlistApi';
import {
  describeGoogleSignInError,
  getGoogleIdToken,
  restoreGoogleSessionIfAny,
  signInWithGoogle,
  signOutGoogle,
  type GoogleSessionUser,
} from '../utils/googleSignIn';

type UsageType = 'firma' | 'prywatnie';

const USAGE_OPTIONS: Array<{ id: UsageType; label: string; icon: typeof HardHat }> = [
  { id: 'firma', label: 'Do firmy', icon: HardHat },
  { id: 'prywatnie', label: 'Prywatnie', icon: House },
];

interface SubmitResult {
  ok: boolean;
  status: 'pending' | 'approved' | 'unconfigured' | 'error';
  message: string;
}

function GoogleLogo() {
  return (
    <svg viewBox="0 0 48 48" className="w-5 h-5 shrink-0" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

/**
 * Beta signup card: Step 1 "Zaloguj się przez Google" (no typed emails — invented
 * addresses are impossible), Step 2 optional usage + description, then submit.
 * The waitlist proxy forwards the Google ID token; the Meister server reads the email from it.
 */
export function BetaSignupCard() {
  const [googleUser, setGoogleUser] = useState<GoogleSessionUser | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [usage, setUsage] = useState<UsageType | null>(null);
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<SubmitResult | null>(null);

  useEffect(() => {
    let active = true;
    void restoreGoogleSessionIfAny().then((user) => {
      if (active && user) setGoogleUser(user);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    setResult(null);
    try {
      const user = await signInWithGoogle();
      if (user) setGoogleUser(user);
    } catch (err) {
      setResult({ ok: false, status: 'error', message: describeGoogleSignInError(err) });
    } finally {
      setSigningIn(false);
    }
  };

  const handleSwitchAccount = async () => {
    await signOutGoogle().catch(() => undefined);
    setGoogleUser(null);
    setResult(null);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setResult(null);
    const idToken = await getGoogleIdToken().catch(() => null);
    if (!idToken) {
      setGoogleUser(null);
      setResult({ ok: false, status: 'error', message: 'Sesja Google wygasła — zaloguj się ponownie.' });
      setBusy(false);
      return;
    }
    const res = await submitBetaWaitlistRequest({
      idToken,
      note: buildWaitlistNote(usage, description),
    });
    setResult(res);
    setBusy(false);
    if (res.ok) {
      setUsage(null);
      setDescription('');
    }
  };

  const submitted = Boolean(result?.ok);

  return (
    <div className="rounded-3xl bg-[#1E2129] border border-[#FF9F1C]/40 p-6 sm:p-7 flex flex-col gap-6">
      <div className="space-y-2.5">
        <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#FF9F1C]">
          Zamknięte testy · prawdziwe AI
        </p>
        <h2 className="font-display text-2xl font-extrabold text-[#F8FAFC]">
          Chcesz mówić własnym głosem? Dołącz do testów
        </h2>
        <p className="text-sm text-[#94A3B8] leading-relaxed">
          Na stronie wyżej odtwarzasz gotowe nagrania pokazowe. Zaloguj się kontem Google, którego używasz w telefonie — dodamy Cię do zamkniętej listy testerów pełnej aplikacji.
        </p>
      </div>

      <div className="space-y-3.5">
        {!googleUser ? (
          <div className="space-y-2">
            <p className="text-sm font-bold text-[#F8FAFC]">
              <span className="font-mono text-[#FF9F1C] mr-1">1.</span>Zaloguj się kontem Google
            </p>
            <button
              type="button"
              onClick={() => void handleGoogleSignIn()}
              disabled={signingIn}
              className="w-full min-h-[52px] px-5 rounded-2xl wp-brand-gradient text-sm sm:text-base font-extrabold inline-flex items-center justify-center gap-3 cursor-pointer disabled:opacity-60 hover:opacity-95 transition-opacity shadow-[0_10px_26px_rgba(255,159,28,0.25)]"
            >
              <span className="w-8 h-8 rounded-lg bg-[#F8FAFC] flex items-center justify-center shrink-0">
                <GoogleLogo />
              </span>
              <span>{signingIn ? 'Otwieram logowanie Google...' : 'Zaloguj się przez Google'}</span>
            </button>
            <p className="text-xs text-[#94A3B8]">
              Nie masz konta Google? Załóżysz je w 2 minuty w oknie logowania.
            </p>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5">
            <div className="rounded-2xl bg-[#13151A] border border-[#FF9F1C]/45 px-4 py-3 flex items-center justify-between gap-3">
              <div className="min-w-0 flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-[#FF9F1C] shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-[11px] text-[#94A3B8]">Zalogowano jako</p>
                  <p className="text-sm font-bold text-[#F8FAFC] truncate">{googleUser.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void handleSwitchAccount()}
                className="min-h-[36px] px-2.5 rounded-xl bg-[#252932] border border-[#2E3340] hover:border-[#FF9F1C]/55 text-xs font-semibold text-[#94A3B8] hover:text-[#F8FAFC] inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Zmień</span>
              </button>
            </div>

            {!submitted && (
              <fieldset className="space-y-2">
                <legend className="block text-sm font-bold text-[#F8FAFC]">
                  <span className="font-mono text-[#FF9F1C] mr-1">2.</span>Do czego chcesz używać Meistra?{' '}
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
                        className={`min-h-[44px] rounded-2xl border text-sm font-bold cursor-pointer transition-colors inline-flex items-center justify-center gap-2 ${
                          selected
                            ? 'bg-[#FF9F1C]/18 border-[#FF9F1C] text-[#FDE68A]'
                            : 'bg-[#13151A] border-[#2E3340] text-[#F8FAFC] hover:border-[#FF9F1C]/55'
                        }`}
                      >
                        <opt.icon className="w-4 h-4 text-[#FF9F1C] shrink-0" aria-hidden="true" />
                        <span>{opt.label}</span>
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
            )}

            {!submitted && (
              <button
                type="submit"
                disabled={busy}
                className="w-full min-h-[52px] px-5 rounded-2xl wp-brand-gradient text-sm sm:text-base font-extrabold inline-flex items-center justify-center gap-2 disabled:opacity-55 cursor-pointer hover:opacity-95 transition-opacity"
              >
                <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{busy ? 'Zapisywanie...' : 'Zapisz mnie do testów'}</span>
              </button>
            )}
          </form>
        )}

        <div aria-live="polite">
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
        </div>
      </div>
    </div>
  );
}
