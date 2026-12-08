#!/usr/bin/env node
/**
 * Stage the shipped game into desktop/game/ before electron-builder packs it.
 *
 * The web build is the product: index.html already carries the whole game (engine, three.js,
 * pixel font, audio). All the desktop shell needs is that one file plus media/, copied next to
 * main.js so electron-builder can put them in the asar.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'desktop', 'game');

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.copyFileSync(path.join(ROOT, 'index.html'), path.join(OUT, 'index.html'));

const media = path.join(ROOT, 'media');
if (fs.existsSync(media)) {
  fs.mkdirSync(path.join(OUT, 'media'), { recursive: true });
  for (const f of fs.readdirSync(media)) {
    if (!/\.(mp3|ogg|wav)$/i.test(f)) continue;
    fs.copyFileSync(path.join(media, f), path.join(OUT, 'media', f));
  }
}

const bytes = fs.statSync(path.join(OUT, 'index.html')).size;
const mediaDir = path.join(OUT, 'media');
const mediaFiles = fs.existsSync(mediaDir) ? fs.readdirSync(mediaDir) : [];
console.log(`staged index.html (${(bytes / 1024).toFixed(0)} KB) + media/ (${mediaFiles.join(', ') || 'none'})`);
