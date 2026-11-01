// 카드 단어마다 자연스러운 한국어 발음 파일(mp3)을 만든다 → prototype/assets/audio/{카드 ID}.mp3
// Microsoft Azure Speech(공식 API, 무료 등급 F0: 월 50만 자)의 신경망 음성을 쓴다. 의존성 없음 (Node 18+).
//
// 사용법 (PowerShell):
//   $env:AZURE_SPEECH_KEY = "<키>"; $env:AZURE_SPEECH_REGION = "koreacentral"
//   node prototype/tools/gen-audio.mjs                 # 전체
//   node prototype/tools/gen-audio.mjs store-001,food-004   # 일부만 다시
// 음성 바꾸기: $env:VOICE = "ko-KR-InJoonNeural"  (기본 ko-KR-SunHiNeural, 여성)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const html = path.join(here, '..', 'index.html');
const outDir = path.join(here, '..', 'assets', 'audio');
const { AZURE_SPEECH_KEY: key, AZURE_SPEECH_REGION: region, VOICE: voice = 'ko-KR-SunHiNeural' } = process.env;
if (!key || !region) {
  console.error('AZURE_SPEECH_KEY 와 AZURE_SPEECH_REGION 환경 변수를 설정하세요.');
  process.exit(1);
}

const only = process.argv[2]?.split(',');
const words = [...fs.readFileSync(html, 'utf8').matchAll(/\{ id: '([a-z0-9-]+)'[^}]*?ko: '([^']+)'/g)]
  .map(m => ({ id: m[1], ko: m[2] }))
  .filter(w => !only || only.includes(w.id));
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

fs.mkdirSync(outDir, { recursive: true });
for (const w of words) {
  // 마침표를 붙여 단어 하나도 평서 억양으로 끝나게, 학습용으로 조금 천천히
  const ssml = `<speak version="1.0" xml:lang="ko-KR"><voice name="${voice}"><prosody rate="-8%">${esc(w.ko)}.</prosody></voice></speak>`;
  const res = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: 'POST',
    headers: {
      'Ocp-Apim-Subscription-Key': key,
      'Content-Type': 'application/ssml+xml',
      'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
      'User-Agent': 'signswipe-prototype',
    },
    body: ssml,
  });
  if (!res.ok) { console.error(`${w.id} ${w.ko}: ${res.status} ${await res.text()}`); process.exitCode = 1; continue; }
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(path.join(outDir, `${w.id}.mp3`), buf);
  console.log(`${w.id}\t${w.ko}\t${(buf.length / 1024).toFixed(1)} KB`);
}
