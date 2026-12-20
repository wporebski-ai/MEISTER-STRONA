# MEISTER-STRONA — interaktywna pokazówka na Vercel

Samodzielna strona aplikacji **Meister** (paleta **02 · Industrialny Bursztyn & Czerń**). Zero zużycia AI na stronie: dwugłosowy auto-film z 6 scenkami (12 statycznych nagrań WAV), symulator telefonu 1:1, pobieranie zawsze najnowszego `meister.apk` i 1-polowy zapis na testy Beta (do Firebase Firestore przez serwer Meistra).

## Uruchomienie lokalne

```bash
npm install
npm run dev
```

## Zmienne środowiskowe na Vercel (Settings → Environment Variables)

| Nazwa | Typ | Wartość |
| --- | --- | --- |
| `MEISTER_API_URL` | **Secret** | adres serwera Meistra na Cloud Run, np. `https://....run.app` (bez `/` na końcu) |
| `VITE_GITHUB_RELEASE_REPO` | Config (opcjonalnie) | `wporebski-ai/MEISTER-STRONA` |

Formularz wysyła e-mail na `/api/beta-waitlist` (funkcja [api/beta-waitlist.ts](api/beta-waitlist.ts)), a dopiero ona przekazuje go do Cloud Run. Adres Cloud Run nie pojawia się w przeglądarce ani w repozytorium. Po zmianie zmiennej zrób **Redeploy**.

## Automatyczna publikacja najnowszego `meister.apk`

Każdy push na `main` w prywatnym repo aplikacji nadpisuje wydanie `v-latest` tutaj (sekret `MEISTER_STRONA_RELEASE_TOKEN` w prywatnym repo, token Fine-grained z **Contents: Read and write** tylko dla `MEISTER-STRONA`). Przycisk „Pobierz meister.apk” zawsze wskazuje najnowszą wersję.

## Nagrania głosowe

`public/audio/scenarios/NN_human.wav` i `NN_meister.wav` — opis i podmiana własnego głosu w `public/audio/scenarios/INSTRUKCJA-AUDIO.txt` (`node scripts/generate-voices.mjs --fix-existing`).

## Testy

```bash
npm run lint
npm test
npm run build
```
