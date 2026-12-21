// @vitest-environment node
import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { LIBRARY } from '../../scripts/insta/photo-library.mjs';
import { photoCaptionLines, photoCredit, pickPhotos } from '../../scripts/insta/photos.mjs';

const ROOT = path.resolve(__dirname, '..', '..');
const LICENCES = /^(domaine public|CC0|accord|CC BY(-SA)? \d\.\d)$/;

describe('Instagram photo library', () => {
  it('only holds real files with an author, a reusable licence and a source', () => {
    const ids = new Set();
    for (const p of LIBRARY) {
      expect(ids.has(p.id), p.id).toBe(false);
      ids.add(p.id);
      expect(existsSync(path.join(ROOT, p.file)), p.file).toBe(true);
      expect(p.author, p.id).toBeTruthy();
      expect(p.licence, p.id).toMatch(LICENCES);
      if (/^CC BY/.test(p.licence)) expect(p.licenceUrl, p.id).toMatch(/^https:\/\/creativecommons\.org\/licenses\//);
      expect(p.source, p.id).toBeTruthy();
      expect(p.checked, p.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('credits every photo and gives the licence links once', () => {
    const photos = pickPhotos([{ id: 'a', placeId: 'chateau' }, { id: 'b', place: 'Centre-ville de Morges' }, { id: 'c' }], '2026-12-22');
    expect(photos.every(Boolean)).toBe(true);
    expect(new Set(photos.map((p) => p.id)).size).toBe(3);
    expect(photos[0].places).toContain('chateau');
    expect(photos[1].places).toContain('grand-rue');
    for (const p of photos) expect(photoCredit(p)).toContain(p.author);
    const lines = photoCaptionLines(photos);
    for (const p of photos) expect(lines[0]).toContain(p.author);
    const urls = photos.map((p) => p.licenceUrl).filter(Boolean);
    for (const u of urls) expect(lines.filter((l) => l.includes(u))).toHaveLength(1);
  });

  it('keeps season-bound photos to their months', () => {
    const december = pickPhotos([{ id: 'x', placeId: 'parc-independance' }], '2026-12-22')[0];
    expect(december.id).not.toBe('tulipes-bona');
  });
});
