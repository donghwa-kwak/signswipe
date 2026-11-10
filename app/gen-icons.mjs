// 홈 화면 로고(index.html의 logoMark SVG)로 Android 앱 아이콘을 만든다.
// 헤드리스 Chrome으로 SVG를 크기별 PNG로 렌더링해 android/app/src/main/res/mipmap-* 에 넣는다.
// 사용법: node gen-icons.mjs   (로고를 바꾸면 아래 SVG도 같이 고친 뒤 다시 실행)
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const res = new URL('./android/app/src/main/res/', import.meta.url);
const tmp = join(process.env.TEMP || 'C:/Android/tmp', 'signswipe-icons');

const FONT = `font-family="Pretendard Variable,Pretendard,Malgun Gothic,sans-serif" font-weight="800" text-anchor="middle"`;
const gradient = `<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4C6FFF"/><stop offset="1" stop-color="#2B44C9"/></linearGradient>`;
const cards = `
  <g transform="rotate(12 30 22)"><rect x="21" y="8" width="19" height="24" rx="4" fill="#FFC53D"/><text x="30.5" y="25" font-size="13" fill="#1E2A78" ${FONT}>A</text></g>
  <g transform="rotate(-8 19 27)"><rect x="8" y="13" width="22" height="27" rx="4.5" fill="#fff"/><text x="19" y="32" font-size="14.5" fill="#2B44C9" ${FONT}>가</text></g>`;

// 구형 아이콘: 둥근 사각형 로고 그대로 / 원형 아이콘: 원 안에 같은 로고
const legacy = `<svg viewBox="0 0 48 48"><defs>${gradient}</defs><rect x="2" y="2" width="44" height="44" rx="12" fill="url(#g)"/><g transform="translate(2.75 2.75) scale(.885)">${cards}</g></svg>`;
const round = `<svg viewBox="0 0 48 48"><defs>${gradient}</defs><circle cx="24" cy="24" r="22" fill="url(#g)"/><g transform="translate(5 5) scale(.79)">${cards}</g></svg>`;
// 적응형 아이콘(Android 8+): 108dp 캔버스, 기기 모양(원/사각형)으로 잘려도 보이도록 카드는 가운데 안전 영역에
const foreground = `<svg viewBox="0 0 108 108"><g transform="translate(18 18) scale(1.5)">${cards}</g></svg>`;
const background = `<svg viewBox="0 0 108 108"><defs>${gradient}</defs><rect width="108" height="108" fill="url(#g)"/></svg>`;

const densities = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
const outputs = [
  ['ic_launcher.png', legacy, 48],
  ['ic_launcher_round.png', round, 48],
  ['ic_launcher_foreground.png', foreground, 108],
  ['ic_launcher_background.png', background, 108],
];

rmSync(tmp, { recursive: true, force: true });
mkdirSync(tmp, { recursive: true });
for (const [name, svg, dp] of outputs) {
  for (const [density, scale] of Object.entries(densities)) {
    const px = Math.round(dp * scale);
    const html = join(tmp, `${name}-${density}.html`);
    const png = join(tmp, `${name}-${density}.png`);
    writeFileSync(html, `<!doctype html><meta charset="utf-8">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<style>html,body{margin:0;background:transparent}svg{display:block;width:${px}px;height:${px}px}</style>${svg}`);
    execFileSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--default-background-color=00000000',
      '--virtual-time-budget=4000', `--window-size=${px},${px}`, `--screenshot=${png}`, pathToFileURL(html).href], { stdio: 'ignore' });
    const dir = new URL(`mipmap-${density}/`, res);
    mkdirSync(dir, { recursive: true });
    writeFileSync(new URL(name, dir), readFileSync(png));
  }
  console.log(`made ${name}`);
}

// 적응형 아이콘이 단색 대신 그라데이션 배경 이미지를 쓰도록 연결
const adaptive = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@mipmap/ic_launcher_background"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>
`;
writeFileSync(new URL('mipmap-anydpi-v26/ic_launcher.xml', res), adaptive);
writeFileSync(new URL('mipmap-anydpi-v26/ic_launcher_round.xml', res), adaptive);
console.log('updated adaptive icon xml');
