import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatBookmark,
  normalizeBookmarkUrl,
  parseStoredBookmarks,
} from '../src/lib/bookmarks.js';

test('normalizes links with and without https to the same URL', () => {
  assert.equal(
    normalizeBookmarkUrl('www.example.com'),
    normalizeBookmarkUrl('https://www.example.com'),
  );
});

test('recovers from empty, corrupted, legacy, and non-array storage values', () => {
  for (const value of [
    null,
    '',
    'not json',
    JSON.stringify(null),
    JSON.stringify(['https://example.com']),
    JSON.stringify({ url: 'https://example.com', slug: 'mona-7fk2' }),
  ]) {
    assert.doesNotThrow(() => parseStoredBookmarks(value));
    assert.deepEqual(parseStoredBookmarks(value), []);
  }
});

test('drops malformed entries from stored bookmark arrays', () => {
  assert.deepEqual(
    parseStoredBookmarks(
      JSON.stringify([
        { url: 'example.com', slug: 'mona-7fk2', extra: 'ignored' },
        { url: 'javascript:alert(1)', slug: 'mona-abcd' },
        { url: 'https://example.com', slug: 'legacy-slug' },
        null,
      ]),
    ),
    [{ url: 'https://example.com/', slug: 'mona-7fk2' }],
  );
});

test('formats a bookmark with the exact visible separator', () => {
  assert.equal(
    formatBookmark({ url: 'https://www.example.com', slug: 'mona-7fk2' }),
    'https://www.example.com :: mona-7fk2',
  );
});
