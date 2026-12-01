// Tax data regression tests. Run with: node --test tests/
// Checks every page's inline bracket tables against the official 2026 values
// and checks that all pages agree with each other for every year.
// Sources (verified 2026-12-01):
//   Brackets: https://www.canada.ca/en/revenue-agency/services/tax/individuals/tax-rates-brackets/current-year.html
//   Basic personal amounts: CRA 2026 TD1 forms (td1-26e.pdf, td1ab-26e.pdf ... td1yt-26e.pdf)
//   Quebec: Revenu Québec (not yet independently re-verified, see docs/TAX-METHODOLOGY.md)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import vm from 'node:vm';

const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');

function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    if (name.startsWith('.') || name === 'node_modules' || name === 'tests') return [];
    const p = join(dir, name);
    return statSync(p).isDirectory() ? htmlFiles(p) : p.endsWith('.html') ? [p] : [];
  });
}

// Pull `const BRACKETS_YYYY = {...};` out of a page and evaluate it in isolation.
function extractBrackets(src) {
  const out = {};
  const re = /const (BRACKETS_(\d{4}))\s*=\s*\{/g;
  let m;
  while ((m = re.exec(src))) {
    let i = m.index + m[0].length - 1, depth = 0;
    for (; i < src.length; i++) {
      if (src[i] === '{') depth++;
      else if (src[i] === '}' && --depth === 0) break;
    }
    const literal = src.slice(m.index + m[0].length - 1, i + 1);
    // structuredClone moves the object out of the vm realm so deepEqual compares plain objects
    out[m[2]] = structuredClone(vm.runInNewContext(`(${literal})`, { Infinity }));
  }
  return out;
}

const pages = htmlFiles(ROOT)
  .map((f) => ({ file: relative(ROOT, f), data: extractBrackets(readFileSync(f, 'utf8')) }))
  .filter((p) => Object.keys(p.data).length);

// Official 2026 values: [thresholds, rates, basic personal amount]
const OFFICIAL_2026 = {
  federal: [[58523, 117045, 181440, 258482], [0.14, 0.205, 0.26, 0.29, 0.33], 16452],
  AB: [[61200, 154259, 185111, 246813, 370220], [0.08, 0.10, 0.12, 0.13, 0.14, 0.15], 22769],
  BC: [[50363, 100728, 115648, 140430, 190405, 265545], [0.056, 0.077, 0.105, 0.1229, 0.147, 0.168, 0.205], 13216],
  MB: [[47564, 101200], [0.108, 0.1275, 0.174], 15780],
  NB: [[52333, 104666, 193861], [0.094, 0.14, 0.16, 0.195], 13664],
  NL: [[44678, 89354, 159528, 223340, 285319, 570638, 1141275], [0.087, 0.145, 0.158, 0.178, 0.198, 0.208, 0.213, 0.218], 13094],
  NS: [[30995, 61991, 97417, 157124], [0.0879, 0.1495, 0.1667, 0.175, 0.21], 11932],
  NT: [[53003, 106009, 172346], [0.059, 0.086, 0.122, 0.1405], 18198],
  NU: [[55801, 111602, 181439], [0.04, 0.07, 0.09, 0.115], 19659],
  ON: [[53891, 107785, 150000, 220000], [0.0505, 0.0915, 0.1116, 0.1216, 0.1316], 12989],
  PE: [[33928, 65820, 106890, 142520, 200000], [0.095, 0.1347, 0.166, 0.1762, 0.19, 0.20], 15000],
  QC: [[54345, 108680, 132245], [0.14, 0.19, 0.24, 0.2575], 18952],
  SK: [[54532, 155805], [0.105, 0.125, 0.145], 20381],
  YT: [[58523, 117045, 181440, 500000], [0.064, 0.09, 0.109, 0.128, 0.15], 16452],
};

test('tax data was found on the expected pages', () => {
  assert.ok(pages.length >= 15, `only ${pages.length} pages with bracket data`);
});

for (const p of pages.filter((p) => p.data['2026'])) {
  test(`2026 brackets match official values: ${p.file}`, () => {
    for (const [jur, [thresholds, rates, bpa]] of Object.entries(OFFICIAL_2026)) {
      const j = p.data['2026'][jur];
      assert.ok(j, `${jur} missing`);
      assert.deepEqual(j.brackets.slice(0, -1).map((b) => b.max), thresholds, `${jur} thresholds`);
      assert.deepEqual(j.brackets.map((b) => b.rate), rates, `${jur} rates`);
      assert.equal(j.personalAmount, bpa, `${jur} basic personal amount`);
    }
  });
}

for (const p of pages) {
  test(`brackets are contiguous and ascending: ${p.file}`, () => {
    for (const [year, table] of Object.entries(p.data)) {
      for (const [jur, j] of Object.entries(table)) {
        j.brackets.forEach((b, i) => {
          assert.ok(b.max > b.min, `${year} ${jur} bracket ${i} empty`);
          if (i) assert.equal(b.min, j.brackets[i - 1].max, `${year} ${jur} gap at bracket ${i}`);
        });
        assert.equal(j.brackets.at(-1).max, Infinity, `${year} ${jur} top bracket not open-ended`);
      }
    }
  });
}

test('every page agrees with the homepage for each year it carries', () => {
  const ref = pages.find((p) => p.file === 'index.html').data;
  for (const p of pages) {
    for (const [year, table] of Object.entries(p.data)) {
      if (!ref[year]) continue;
      for (const jur of Object.keys(ref[year])) {
        assert.deepEqual(table[jur]?.brackets, ref[year][jur].brackets, `${p.file} ${year} ${jur} brackets differ from homepage`);
        assert.equal(table[jur]?.personalAmount, ref[year][jur].personalAmount, `${p.file} ${year} ${jur} BPA differs from homepage`);
      }
    }
  }
});

// 2026 CPP/CPP2/EI (canada.ca CPP, CPP2 and EI rate pages, checked 2026-12-01)
test('tax refund calculator uses official 2026 CPP and EI values', () => {
  const src = readFileSync(join(ROOT, 'tax-refund', 'index.html'), 'utf8');
  assert.match(src, /2026: \{ rate1: 0\.0595, exemption: 3500, max1: 74600, rate2: 0\.04, max2: 85000 \}/);
  assert.match(src, /2026: \{ rate: 0\.0163, maxInsurable: 68900 \}/);
});
