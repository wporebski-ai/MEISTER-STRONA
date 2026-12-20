# MEISTER-STRONA — Interaktywna pokazówka na Vercel

Lekka, samodzielna strona WWW aplikacji **Meister (V3 Testers)** w palecie **02 · Industrialny Bursztyn & Czerń**. Zużywa **0 limitów API Gemini/TTS**, zawiera żywy symulator telefonu 1:1, 8 scenariuszy z trasy, przewodnik ze strzałkami, wirtualny guzik Zello BLE PTT, tester własnych próbek głosu (`.mp3` / `.wav`), pobieranie zawsze najnowszego `meister.apk` oraz formularz zapisu na zamkniętą Betę (zapis do Firebase Firestore przez chroniony serwer Meistra).

## Uruchomienie lokalne

```bash
npm install
npm run dev
```

## Wdrożenie na Vercel (2 minuty)

1. Wypchnij ten folder do publicznego repozytorium GitHub `wporebski-ai/MEISTER-STRONA` (zero sekretów w środku!).
2. Na [vercel.com](https://vercel.com) wybierz **Add New → Project** i wskaż `MEISTER-STRONA` (framework **Vite** wykryje się sam).
3. W **Settings → Environment Variables** dodaj:
   - `VITE_MEISTER_API_URL` = adres Twojego serwera Meistra na Cloud Run (np. `https://pudelko-ai-meister-....run.app`) — pod formularz zapisów na Betę (`POST /api/public/beta-waitlist` → Firebase Firestore).
   - `VITE_GITHUB_RELEASE_REPO` = `wporebski-ai/MEISTER-STRONA` (domyślne).

## Automatyczna publikacja najnowszego `meister.apk`

Kod główny `PudelkoAI-Meister` zostaje w 100% prywatny. Aby każdy nowy build APK sam pojawiał się na stronie:

1. Na GitHubie wygeneruj Fine-grained Personal Access Token (z uprawnieniem **Contents: Read and write** wyłącznie dla repozytorium `MEISTER-STRONA`).
2. W prywatnym repo `PudelkoAI-Meister → Settings → Secrets and variables → Actions` dodaj sekret `MEISTER_STRONA_RELEASE_TOKEN`.
3. Od tego momentu każdy push na `main` w `PudelkoAI-Meister` nadpisze wydanie `v-latest` tutaj, a przycisk **„Pobierz meister.apk”** na stronie od razu poda świeżą wersję z aktualną datą i rozmiarem.

## Dodanie prawdziwych próbek głosu (gdy wybierzesz silnik TTS)

Wrzuć pliki `scenario-01.mp3` … `scenario-08.mp3` do folderu `public/audio/scenarios/`. Strona wykryje je automatycznie i odtworzy z żywym lip-syncem oraz bursztynową Linią Stanu (szczegóły w `public/audio/scenarios/INSTRUKCJA-AUDIO.txt`).

## Testy i weryfikacja

```bash
npm run lint
npm test
npm run build
```
