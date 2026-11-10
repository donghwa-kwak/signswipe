// HTML 프로토타입(index.html + assets)을 www/로 복사한다. 저장소 안의 ../prototype을 먼저 쓰고, 없으면 OneDrive 폴더에서 찾는다.
// HTML을 고친 뒤 `npm run sync`를 실행하면 Android 프로젝트까지 반영된다.
import { cpSync, existsSync, rmSync, mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const inRepo = fileURLToPath(new URL('../prototype', import.meta.url));
const src = process.env.PROTOTYPE_DIR
  ?? (existsSync(inRepo) ? inRepo : null)
  ?? join(homedir(), 'OneDrive', '바탕 화면', '중간 시험 대체 프로젝트', 'prototype');
const out = new URL('./www/', import.meta.url);

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(src, 'index.html'), new URL('index.html', out));
cpSync(join(src, 'assets'), new URL('assets/', out), { recursive: true });
console.log(`copied ${src} -> www/`);
