import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readState } from '../src/ui/hash.js';

const base = { text: 'عمر', layout: 'square', depth: 3, kashida: 24, theme: 'lapis', style: 'solid', frame: true, lang: 'en' };

test('a shared link restores every setting', () => {
  const s = readState('#t=%D8%B3%D9%84%D8%A7%D9%85&l=band&d=4&k=10&th=neon&s=dot&f=0&lang=ar', base);
  assert.deepEqual(s, { text: 'سلام', layout: 'band', depth: 4, kashida: 10, theme: 'neon', style: 'dot', frame: false, lang: 'ar' });
});

test('bad values in a link keep the current settings', () => {
  const s = readState('l=circle&d=9&k=100000&th=toString&s=blob&lang=xx', base);
  assert.deepEqual(s, base);
  assert.equal(readState('k=-5', base).kashida, 24);
  assert.equal(readState('k=1e3', base).kashida, 24);
  assert.equal(readState('d=2.5', base).depth, 3);
  assert.equal(readState('k=0', base).kashida, 0);
});

test('an over-long word is cut to the input limit', () => {
  assert.equal(readState('t=' + 'A'.repeat(500), base).text.length, 60);
});

test('readState does not change the state it is given', () => {
  const copy = { ...base };
  readState('l=band', base);
  assert.deepEqual(base, copy);
});

test('a long text is cut by characters, never in half an emoji', () => {
  const s = readState('t=' + encodeURIComponent('a'.repeat(59) + '😀😀'), base);
  assert.equal([...s.text].length, 60);
  assert.ok(s.text.endsWith('😀'));
  assert.equal(s.text.length, 61); // 59 letters + one whole emoji (2 UTF-16 units)
});

test('f=false and f=off also turn the frame off', () => {
  for (const v of ['0', 'false', 'FALSE', 'off', 'no']) assert.equal(readState('f=' + v, base).frame, false, v);
  assert.equal(readState('f=1', base).frame, true);
});

test('a=0 in a link turns the animation off, and links without it keep it on', () => {
  const anim = { ...base, animate: true };
  for (const v of ['0', 'false', 'off']) assert.equal(readState('a=' + v, anim).animate, false, v);
  assert.equal(readState('a=1', { ...base, animate: false }).animate, true);
  assert.equal(readState('t=KUFI', anim).animate, true);
});
