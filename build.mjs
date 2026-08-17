import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
rmSync('dist', { recursive: true, force: true });
mkdirSync('dist/assets', { recursive: true });
cpSync('src/index.html', 'dist/index.html');
cpSync('src/style.css', 'dist/style.css');
cpSync('src/game.js', 'dist/game.js');
cpSync('assets/chime.wav', 'dist/assets/chime.wav');
