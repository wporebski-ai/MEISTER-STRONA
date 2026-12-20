/**
 * Jednorazowy generator nagrań do pokazowego filmu na stronie (offline, NIE trafia do bundla).
 *
 * - Meister: gemini-3.8-flash-tts + własny głos voice_p53txl6y3yzi + styl "kumpel z ekipy".
 * - Człowiek: gemini-3.8-flash-lite-tts + inny męski głos (Orus) — oszczędza limit.
 * - Klucz: GEMINI_API_KEY ze zmiennej środowiskowej albo odczyt (tylko do odczytu) z ../MEISTER/.env.
 *   Klucz nigdy nie jest wypisywany ani zapisywany w tym repo.
 * - Wynik: public/audio/scenarios/NN_human.wav i NN_meister.wav (24 kHz mono, przycięta cisza).
 *
 * Użycie:  node scripts/generate-voices.mjs                (pomija już istniejące pliki)
 *          node scripts/generate-voices.mjs --force        (generuje wszystko od nowa)
 *          node scripts/generate-voices.mjs --only=03      (tylko jedna scenka)
 *          node scripts/generate-voices.mjs --fix-existing (naprawia lokalnie WAV: usuwa C2PA, dodaje 550 ms ciszy na końcu)
 */
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = join(ROOT, 'public', 'audio', 'scenarios');
const LEAD_SILENCE_MS = 60;
const TAIL_SILENCE_MS = 550;
const MICRO_FADE_MS = 6;

const MEISTER_MODEL = 'gemini-3.8-flash-tts';
const MEISTER_VOICE = 'voice_p53txl6y3yzi';
const MEISTER_STYLE =
  'Mów naturalnie, po ludzku, jak ogarnięty kumpel z ekipy budowlanej w swobodnej rozmowie przez słuchawkę. Tempo lekko żwawe, niski, luźny głos bez spikerskiego tonu. Przy docinkach lekki uśmiech w głosie i nuta kumpelskiej ironii, przy ostrzeżeniach i konkretach rzeczowo.';

const HUMAN_MODEL = 'gemini-3.8-flash-lite-tts';
const HUMAN_VOICE = 'Orus';
const HUMAN_STYLE =
  'Naturalny męski głos fachowca mówiącego w biegu na budowie, swobodnie i trochę na szybko, jak do kumpla przez słuchawkę. Bez lektorskiej sztywności i bez teatralności.';

/** Zatwierdzone teksty 6 scenek (kolejność = numer pliku). */
const SCENES = [
  {
    id: '01',
    human: 'Meister, dorzuć u Kowalskiego pięć worków cementu… czekaj, weź jednak dziesięć, i dwie tarcze do betonu.',
    meister: 'Dobra, szefie. Razem u Kowalskiego wisi już piętnaście worków cementu, bo piątkę pisałeś rano. Tarcze też na liście.',
  },
  {
    id: '02',
    human: 'Zapisz obmiar u Nowaka: kostka czterdzieści osiem metrów, trzydzieści metrów obrzeża i ciasny wjazd pod koparkę.',
    meister: 'Złapane pod Nowaka — metry, obrzeża i uwaga o wjeździe siedzą w zakresie. Wieczorem przerzucisz jednym klikiem do kosztorysu, bez szukania po mokrych kartkach.',
  },
  {
    id: '03',
    human: 'Kończymy korytowanie, przełącz czas na ustawianie obrzeży.',
    meister: 'Korytowanie zamknięte — dwie godziny dwadzieścia, całkiem żwawo poszło. Od teraz biją obrzeża u Kowalskiego.',
  },
  {
    id: '04',
    human: 'Jutro na dziewiątą zamawiam gruszkę z betonem do Kowalskiego. Przypomnij pół godziny wcześniej.',
    meister: 'Budzik na wpół do dziewiątej ustawiony, ale uważaj, szefie — nad ranem zapowiadają przymrozek minus trzy. Szykuj plandeki albo plastyfikator.',
  },
  {
    id: '05',
    human: 'Ej, jaki był kod do bramy u Nowaka i jaką tam fugę w końcu ustaliliśmy?',
    meister: 'Już zerkam… Brama to dwadzieścia cztery osiemdziesiąt, a fuga bazaltowa — sam kazałeś zapisać, żeby klient trzeci raz nie zmienił zdania.',
  },
  {
    id: '06',
    human: 'Dobra, zwijamy sprzęt do chaty. Podsumuj, co dziś zrobione i co wisi na rano.',
    meister: 'Kawał roboty dzisiaj — sześć i pół godziny na stoperze, korytowanie i obrzeża zamknięte. Ale cement na jutro dalej niekupiony, więc rano zaczynasz od składu, ziom. Spadaj pod prysznic.',
  },
];

/** Wymowa jak w aplikacji: nazwa asystenta czytana po polsku. */
function normalizeForPolishTts(text) {
  return text.replace(/\bMeister(a|owi|em|ze)?\b/g, (_m, suffix = '') => `Majster${suffix}`);
}

function resolveApiKey() {
  const fromEnv = process.env.GEMINI_API_KEY?.trim();
  if (fromEnv) return fromEnv;
  const envPath = resolve(ROOT, '..', 'MEISTER', '.env');
  if (!existsSync(envPath)) return '';
  const line = readFileSync(envPath, 'utf8')
    .split(/\r?\n/)
    .find((l) => /^\s*GEMINI_API_KEY\s*=/.test(l));
  if (!line) return '';
  return line.replace(/^\s*GEMINI_API_KEY\s*=\s*/, '').trim().replace(/^["']|["']$/g, '');
}

function parseSampleRate(mimeType) {
  const match = /rate=(\d+)/i.exec(mimeType || '');
  return match ? Number(match[1]) : 24000;
}

/** Wyciąga czyste próbki PCM i częstotliwość z kontenera RIFF/WAVE (usuwa chunki typu C2PA). */
function extractPcmAndRate(wavBuf) {
  if (wavBuf.length < 44 || wavBuf.subarray(0, 4).toString('ascii') !== 'RIFF') {
    throw new Error('Nieprawidłowy nagłówek RIFF/WAVE.');
  }
  let sampleRate = 24000;
  let dataBuf = null;
  let offset = 12;
  while (offset + 8 <= wavBuf.length) {
    const chunkId = wavBuf.subarray(offset, offset + 4).toString('ascii');
    const chunkSize = wavBuf.readUInt32LE(offset + 4);
    const bodyStart = offset + 8;
    const bodyEnd = Math.min(wavBuf.length, bodyStart + chunkSize);
    if (chunkId === 'fmt ' && bodyEnd - bodyStart >= 16) {
      sampleRate = wavBuf.readUInt32LE(bodyStart + 4);
    } else if (chunkId === 'data') {
      dataBuf = wavBuf.subarray(bodyStart, bodyEnd);
    }
    offset = bodyStart + chunkSize + (chunkSize % 2);
  }
  if (!dataBuf) throw new Error('Brak chunka data w pliku WAV.');
  return { pcm: Buffer.from(dataBuf), sampleRate };
}

/**
 * Idempotentnie zachowuje 100% mowy (przycina wyłącznie cyfrową ciszę <= 2),
 * wygładza 6 ms końcówki i dokłada 60 ms oddechu na starcie oraz 550 ms ciszy na końcu,
 * żeby odtwarzacze / Bluetooth / Windows nigdy nie ucinały ostatniej litery.
 */
function padCleanSpeechPcm(pcm, sampleRate) {
  const count = Math.floor(pcm.byteLength / 2);
  const src = new Int16Array(pcm.buffer, pcm.byteOffset, count);
  const zeroFloor = 2;
  let start = 0;
  let end = count - 1;
  while (start < end && Math.abs(src[start]) <= zeroFloor) start += 1;
  while (end > start && Math.abs(src[end]) <= zeroFloor) end -= 1;

  const speechLen = Math.max(0, end - start + 1);
  const leadSamples = Math.round((sampleRate * LEAD_SILENCE_MS) / 1000);
  const tailSamples = Math.round((sampleRate * TAIL_SILENCE_MS) / 1000);
  const fadeOutSamples = Math.min(speechLen, Math.round((sampleRate * MICRO_FADE_MS) / 1000));
  const fadeInSamples = Math.min(speechLen, Math.round((sampleRate * 2) / 1000));

  const out = new Int16Array(leadSamples + speechLen + tailSamples);
  for (let i = 0; i < speechLen; i += 1) {
    let sample = src[start + i];
    if (i < fadeInSamples) {
      sample = Math.round(sample * (i / fadeInSamples));
    }
    const distFromEnd = speechLen - 1 - i;
    if (distFromEnd < fadeOutSamples) {
      sample = Math.round(sample * (distFromEnd / fadeOutSamples));
    }
    out[leadSamples + i] = sample;
  }
  return Buffer.from(out.buffer, out.byteOffset, out.byteLength);
}

function pcmToWav(pcm, sampleRate) {
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(1, 22); // mono
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function synthesize(ai, { text, model, voice, style }) {
  const call = (withStyle) =>
    ai.models.generateContent({
      model,
      contents: [
        {
          role: 'user',
          parts: [withStyle ? { text, speechMetadata: { style } } : { text }],
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } },
      },
    });

  let lastErr;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      let response;
      try {
        response = await call(true);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (!msg.includes('speechMetadata')) throw err;
        console.warn('   (model nie przyjął speechMetadata — generuję bez instrukcji stylu)');
        response = await call(false);
      }
      const part = response.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
      if (!part) throw new Error('Model nie zwrócił audio.');
      return { base64: part.inlineData.data, mimeType: part.inlineData.mimeType || '' };
    } catch (err) {
      lastErr = err;
      const msg = err instanceof Error ? err.message : String(err);
      const retryable = /429|503|RESOURCE_EXHAUSTED|UNAVAILABLE|overloaded/i.test(msg);
      if (!retryable || attempt === 3) break;
      const waitMs = attempt * 15000;
      console.warn(`   Chwilowy limit/przeciążenie — ponawiam za ${waitMs / 1000} s...`);
      await sleep(waitMs);
    }
  }
  throw lastErr;
}

async function fixExistingFiles(only) {
  let fixed = 0;
  for (const scene of SCENES) {
    if (only && scene.id !== only) continue;
    for (const role of ['human', 'meister']) {
      const file = `${scene.id}_${role}.wav`;
      const outPath = join(OUT_DIR, file);
      if (!existsSync(outPath)) {
        console.warn(`! Brak pliku ${file} — pomijam`);
        continue;
      }
      const raw = readFileSync(outPath);
      const { pcm, sampleRate } = extractPcmAndRate(raw);
      const padded = padCleanSpeechPcm(pcm, sampleRate);
      const cleanWav = pcmToWav(padded, sampleRate);
      writeFileSync(outPath, cleanWav);
      fixed += 1;
      const sec = (padded.length / 2 / sampleRate).toFixed(2);
      console.log(`  ✓ ${file}  ${(cleanWav.length / 1024).toFixed(0)} KB  (${sec} s, bez C2PA, +${TAIL_SILENCE_MS} ms ciszy)`);
    }
  }
  console.log(`\nNaprawiono lokalnie ${fixed} plików WAV (0 zapytań do API).`);
}

async function main() {
  const args = process.argv.slice(2);
  const force = args.includes('--force');
  const fixExisting = args.includes('--fix-existing');
  const onlyArg = args.find((a) => a.startsWith('--only='));
  const only = onlyArg ? onlyArg.split('=')[1] : null;

  if (fixExisting) {
    await fixExistingFiles(only);
    return;
  }

  const apiKey = resolveApiKey();
  if (!apiKey) {
    console.error('Brak GEMINI_API_KEY (ani w zmiennej środowiskowej, ani w ../MEISTER/.env).');
    process.exit(1);
  }
  // Identyczna konfiguracja klienta jak w serwerze Meistra (v1beta + nagłówek AI Studio).
  const ai = new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: { apiVersion: 'v1beta', headers: { 'User-Agent': 'aistudio-build' } },
  });
  mkdirSync(OUT_DIR, { recursive: true });

  const jobs = [];
  for (const scene of SCENES) {
    if (only && scene.id !== only) continue;
    jobs.push({
      file: `${scene.id}_human.wav`,
      text: normalizeForPolishTts(scene.human),
      model: HUMAN_MODEL,
      voice: HUMAN_VOICE,
      style: HUMAN_STYLE,
    });
    jobs.push({
      file: `${scene.id}_meister.wav`,
      text: normalizeForPolishTts(scene.meister),
      model: MEISTER_MODEL,
      voice: MEISTER_VOICE,
      style: MEISTER_STYLE,
    });
  }

  let generated = 0;
  let failed = 0;
  for (const job of jobs) {
    const outPath = join(OUT_DIR, job.file);
    if (!force && existsSync(outPath)) {
      console.log(`= ${job.file} (już istnieje — pomijam)`);
      continue;
    }
    console.log(`> ${job.file}  [${job.model} · ${job.voice}]`);
    try {
      const { base64, mimeType } = await synthesize(ai, job);
      const raw = Buffer.from(base64, 'base64');
      let pcm;
      let rate;
      if (/wav/i.test(mimeType) || raw.subarray(0, 4).toString('ascii') === 'RIFF') {
        const extracted = extractPcmAndRate(raw);
        pcm = extracted.pcm;
        rate = extracted.sampleRate;
      } else {
        pcm = raw;
        rate = parseSampleRate(mimeType);
      }
      const wav = pcmToWav(padCleanSpeechPcm(pcm, rate), rate);
      writeFileSync(outPath, wav);
      generated += 1;
      console.log(`  ✓ ${(statSync(outPath).size / 1024).toFixed(0)} KB`);
      await sleep(1200);
    } catch (err) {
      failed += 1;
      console.error(`  ✗ ${job.file}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  console.log(`\nGotowe: wygenerowano ${generated}, błędów ${failed}, folder: public/audio/scenarios/`);
  if (failed > 0) process.exit(2);
}

void main();
