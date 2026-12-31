#!/usr/bin/env node
// @ts-check
// Hermetic test suite — no network, no dependencies beyond Node's built-ins.
// Run with: node test.mjs

import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readFileSync, existsSync, mkdirSync, chmodSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';

const HERE = dirname(fileURLToPath(import.meta.url));
const CLI = join(HERE, 'deck.mjs');

/** Runs the CLI, returning status and combined output instead of throwing. */
function run(args, cwd, extraEnv = {}) {
  try {
    const stdout = execFileSync('node', [CLI, ...args], { cwd, encoding: 'utf8', stdio: 'pipe', env: { ...process.env, ...extraEnv } });
    return { status: 0, out: stdout };
  } catch (err) {
    return { status: err.status ?? 1, out: `${err.stdout ?? ''}${err.stderr ?? ''}` };
  }
}

import { parseSpec, validate, slideSha, translationErrors, renderRevealHtml, renderPrintHtml, indonesianWords, englishSlideErrors, scanResiduals, restamp, renderMateri, approve, approvalState, parseRps, extract, applyMap, checkSlotTruth, checkVerbatimSubCpmk, slideLoadAdvisories, LOAD_THRESHOLDS } from './deck.mjs';

let passed = 0;
const failed = [];
function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`  ✓ ${name}`);
  } catch (err) {
    failed.push(name);
    console.error(`  ✗ ${name}\n    ${err.message}`);
    process.exitCode = 1;
  }
}

// ── seam 1: parseSpec ─────────────────────────────────────────────────────────

const MINIMAL = `---
course: Business Intelligence Systems
session: 1
slot-start: "18:15"
slot-minutes: 105
---

## 8. Manifest slide

### SLIDE 1 · Title
**VISUAL** — title slide, no picture.
**KONTEN**
LEAD: Business Intelligence Systems
**NOTES** \`[min 000 · 18:15]\` Biarkan tampil sampai 18:15 tepat.

### SLIDE 2 · Tonight
**VISUAL** — three-column table.
**KONTEN**
- Opening
**NOTES** \`[min 008 · 18:23]\` Katakan sesi selesai 20:00.
`;

test('parses frontmatter into typed fields', () => {
  const spec = parseSpec(MINIMAL);
  assert.equal(spec.frontmatter.session, 1);
  assert.equal(spec.frontmatter['slot-start'], '18:15');
  assert.equal(spec.frontmatter['slot-minutes'], 105);
});

test('parses each slide with number, title, visual, konten and notes', () => {
  const spec = parseSpec(MINIMAL);
  assert.equal(spec.errors.length, 0);
  assert.equal(spec.slides.length, 2);
  const [one, two] = spec.slides;
  assert.equal(one.n, 1);
  assert.equal(one.title, 'Title');
  assert.match(one.visual, /title slide/);
  assert.match(one.konten, /LEAD: Business Intelligence Systems/);
  assert.equal(one.min, 0);
  assert.equal(one.clock, '18:15');
  assert.match(one.notes, /Biarkan tampil/);
  assert.equal(two.n, 2);
  assert.equal(two.min, 8);
});

test('a slide missing NOTES errors with its slide number and line', () => {
  const spec = parseSpec(MINIMAL.replace(/\*\*NOTES\*\* `\[min 008 · 18:23\]` Katakan sesi selesai 20:00\.\n/, ''));
  assert.equal(spec.slides.length, 2, 'the malformed slide is still parsed, not dropped');
  const [err] = spec.errors;
  assert.ok(err, 'expected an error for the slide with no NOTES');
  assert.equal(err.slide, 2);
  assert.match(err.message, /NOTES/);
  assert.ok(err.line > 0, 'error carries a line number');
});

// ── seam 2: validate ──────────────────────────────────────────────────────────

const errorsFor = (text) => validate(parseSpec(text)).map((e) => e.message).join(' | ');

test('a clock stamp that disagrees with slot start + offset is an error', () => {
  // slot starts 18:15, so min 008 must read 18:23 — not 18:40.
  const drifted = MINIMAL.replace('[min 008 · 18:23]', '[min 008 · 18:40]');
  assert.match(errorsFor(drifted), /slide 2.*18:23/);
});

test('a correct spec validates clean', () => {
  assert.equal(errorsFor(MINIMAL), '');
});

test('TODO UKUR without a FLAG on the same slide is an error naming the slide', () => {
  const src = MINIMAL.replace('LEAD: Business Intelligence Systems', 'LEAD: rata-rata TODO UKUR detik');
  assert.match(errorsFor(src), /slide 1 has TODO UKUR but no \*\*FLAG\*\*/);
});

test('TODO UKUR with a FLAG on the same slide validates clean', () => {
  const src = MINIMAL.replace('LEAD: Business Intelligence Systems', 'LEAD: rata-rata TODO UKUR detik\n**FLAG** ukur waktu muat');
  assert.equal(errorsFor(src), '');
});

test('offsets running backwards are an error', () => {
  // slide 1 at min 020, slide 2 still at min 008 — the deck moves back in time.
  const backwards = MINIMAL.replace('[min 000 · 18:15]', '[min 020 · 18:35]');
  assert.match(errorsFor(backwards), /monotonic|backwards/i);
});

test('slides sharing one minute offset are fine', () => {
  // Sesi 1 legitimately stamps slides 1-3 all at min 000 (the late-arrival window).
  const shared = MINIMAL.replace('[min 008 · 18:23]', '[min 000 · 18:15]');
  assert.equal(errorsFor(shared), '');
});

test('a teaching deck outside its mandate is an error', () => {
  const teaching = MINIMAL.replace('session: 1', 'session: 1\nmandate: 30-40');
  assert.match(errorsFor(teaching), /2 slides.*30–40|30-40/);
});

test('a logistics-only deck is exempt from the mandate', () => {
  const logistics = MINIMAL.replace('session: 1', 'session: 1\nmandate: 30-40\ndeck-type: logistics');
  assert.equal(errorsFor(logistics), '');
});

// ── seam 2b: checkSlotTruth (ADR 0008) ─────────────────────────────────────────

const SLOT_TABLE = {
  'Business Intelligence Systems': { start: '18:15', minutes: 105, confirmed: 'test' },
  'Software Development Life Cycle': { oddStart: '18:30', evenStart: '20:00', minutes: 90, confirmed: 'test' },
};

test('a naskah matching the real slot passes slot truth', () => {
  const fm = { course: 'Business Intelligence Systems', session: 1, 'slot-start': '18:15', 'slot-minutes': 105 };
  assert.deepEqual(checkSlotTruth(fm, SLOT_TABLE), []);
});

test('a 150-minute BI naskah fails slot truth, naming the disagreeing field', () => {
  const fm = { course: 'Business Intelligence Systems', session: 1, 'slot-start': '18:15', 'slot-minutes': 150 };
  const errors = checkSlotTruth(fm, SLOT_TABLE);
  assert.equal(errors.length, 1);
  assert.match(errors[0].message, /slot-minutes 150 disagrees with the real Business Intelligence Systems slot \(105 min\)/);
});

test('SDLC odd sesi is checked against 18:30', () => {
  const fm = { course: 'Software Development Life Cycle', session: 3, 'slot-start': '18:30', 'slot-minutes': 90 };
  assert.deepEqual(checkSlotTruth(fm, SLOT_TABLE), []);
});

test('SDLC even sesi is checked against 20:00, not the odd start', () => {
  const fm = { course: 'Software Development Life Cycle', session: 4, 'slot-start': '18:30', 'slot-minutes': 90 };
  const errors = checkSlotTruth(fm, SLOT_TABLE);
  assert.equal(errors.length, 1);
  assert.match(errors[0].message, /slot-start "18:30" disagrees with the real Software Development Life Cycle slot \(20:00\)/);
});

test('SDLC without a numeric session field refuses instead of guessing parity', () => {
  const fm = { course: 'Software Development Life Cycle', 'slot-start': '18:30', 'slot-minutes': 90 };
  const errors = checkSlotTruth(fm, SLOT_TABLE);
  assert.equal(errors.length, 1);
  assert.match(errors[0].message, /needs a numeric "session" field/);
});

test('an unknown course fails, telling the lecturer to supply the real slot', () => {
  const fm = { course: 'Underwater Basketweaving', session: 1, 'slot-start': '18:00', 'slot-minutes': 90 };
  const errors = checkSlotTruth(fm, SLOT_TABLE);
  assert.equal(errors.length, 1);
  assert.match(errors[0].message, /unknown course "Underwater Basketweaving" — ask the lecturer for the real slot/);
});

// ── seam 4: scanResiduals ─────────────────────────────────────────────────────

const MAP = { Flip: 'NusaPay', LAPAK_GAMING: 'PARTNER_A', BillFazz: 'Partner C' };

test('a mapped identifier left in the text is a hit, with its line', () => {
  const hits = scanResiduals('baris satu\nuuid product_id "Flip product ID"\n', MAP);
  assert.equal(hits.length, 1);
  assert.equal(hits[0].line, 2);
  assert.equal(hits[0].match, 'Flip');
});

test('mapped identifiers are matched case-insensitively', () => {
  // The Sesi 1 source carried both `BILLFAZZ` and `BillFazz`; missing either ships the name.
  assert.equal(scanResiduals('code BILLFAZZ here', MAP).length, 1);
});

test('generic classes are caught even when absent from the map', () => {
  const text = [
    'contact bob@example.com',
    'see https://internal.example.com/x',
    'api_key: sk-abc123',
    'tags: [#work/flip]',
    'vault 02-Projects/Flip/notes.md',
  ].join('\n');
  const kinds = new Set(scanResiduals(text, {}).map((h) => h.kind));
  for (const kind of ['email', 'url', 'credential', 'work-tag', 'vault-path']) {
    assert.ok(kinds.has(kind), `expected a ${kind} hit`);
  }
});

test('an elided placeholder URL is not reported as a URL', () => {
  // Schema docs write `"product_img_url": "https://..."` — there is no host to leak, and a
  // scanner that cries wolf gets ignored.
  assert.deepEqual(scanResiduals('"product_img_url": "https://...",', {}), []);
  assert.equal(scanResiduals('see https://internal.example.com/x', {}).length, 1);
});

test('applyMap replaces longest keys first, so a short key cannot eat a long one', () => {
  // Both `GrabFood` and `Grab` are in the real Sesi 2 map. Shortest-first would turn
  // GrabFoodMenuSyncLog into PlatformAFoodMenuSyncLog and ship the partner name.
  const map = { GrabFoodMenuSyncLog: 'PlatformASyncLog', GrabFood: 'PlatformA', Grab: 'PlatformA' };
  const out = applyMap('table GrabFoodMenuSyncLog joins GrabFood via Grab', map);
  assert.equal(out, 'table PlatformASyncLog joins PlatformA via PlatformA');
  assert.ok(!out.includes('Grab'), 'no fragment of the original name survives');
});

test('a fully sanitised document scans clean', () => {
  const clean = 'uuid product_id "NusaPay product ID"\ncode PARTNER_A\n';
  assert.deepEqual(scanResiduals(clean, MAP), []);
});

// ── seam 5: CLI ───────────────────────────────────────────────────────────────

const dir = mkdtempSync(join(tmpdir(), 'rps-deck-'));
const FLAGGED = MINIMAL.replace('**NOTES** `[min 008 · 18:23]`', '**FLAG** butuh dua angka\n**NOTES** `[min 008 · 18:23]`');
writeFileSync(join(dir, 'ok.md'), MINIMAL);
writeFileSync(join(dir, 'flagged.md'), FLAGGED);
writeFileSync(join(dir, 'broken.md'), MINIMAL.replace('**VISUAL** — three-column table.\n', ''));

test('check passes a clean spec', () => {
  const { status, out } = run(['check', 'ok.md'], dir);
  assert.equal(status, 0, out);
  assert.match(out, /2 slides/);
});

test('check fails a spec with a missing field, naming the slide', () => {
  const { status, out } = run(['check', 'broken.md'], dir);
  assert.equal(status, 1);
  assert.match(out, /slide 2/);
  assert.match(out, /VISUAL/);
});

// `check` also validates against the real slot table shipped in slots.json (ADR 0008),
// not only the naskah's own internal DUR/clock consistency.
const BAD_SLOT = MINIMAL.replace('slot-minutes: 105', 'slot-minutes: 150');
writeFileSync(join(dir, 'bad-slot.md'), BAD_SLOT);

test('check refuses a naskah whose slot-minutes disagrees with the real course slot', () => {
  const { status, out } = run(['check', 'bad-slot.md'], dir);
  assert.equal(status, 1, out);
  assert.match(out, /slot-minutes 150 disagrees with the real Business Intelligence Systems slot \(105 min\)/);
});

const SLIDES_NAME = 'Business Intelligence Systems - Sesi 01 - Slides.html';
const STUDENT_PDF = 'Business Intelligence Systems - Sesi 01 - Slides - Student.pdf';

// `build` renders through the pinned reveal/ workspace, and the PDF step runs its Chromium.
// Install it once with: cd reveal && npm install && npx playwright-chromium install chromium

// `build` is a single unconditional gate: no open FLAG and a fresh approval, or nothing
// is written. There is no lesser "preview an unapproved draft" mode any more.

test('build refuses while a FLAG is open, approved or not', () => {
  const { status, out } = run(['build', '--lang', 'en', 'flagged.md'], dir);
  assert.equal(status, 1, out);
  assert.match(out, /FLAG/);
  assert.ok(!existsSync(join(dir, SLIDES_NAME)), 'nothing written while a FLAG is open');
});

test('build refuses an unapproved naskah', () => {
  const { status, out } = run(['build', '--lang', 'en', 'ok.md'], dir);
  assert.equal(status, 1, out);
  assert.match(out, /not approved/i);
});

test('build refuses a stale approval', () => {
  writeFileSync(join(dir, 'appr.md'), approve(MINIMAL, '2026-09-04'));
  assert.equal(run(['build', '--lang', 'en', 'appr.md'], dir).status, 0, 'approved build works');
  // one character of note text changes, and the approval no longer describes the file
  writeFileSync(join(dir, 'appr.md'), approve(MINIMAL, '2026-09-04').replace('20:00.', '20:05.'));
  const { status, out } = run(['build', '--lang', 'en', 'appr.md'], dir);
  assert.equal(status, 1, out);
  assert.match(out, /changed since approval|stale/i);
});

test('a stray --final is a harmless no-op, not an error', () => {
  writeFileSync(join(dir, 'appr2.md'), approve(MINIMAL, '2026-09-04'));
  const { status, out } = run(['build', '--lang', 'en', '--final', 'appr2.md'], dir);
  assert.equal(status, 0, out);
});

test('build emits the HTML and the student PDF only, named from course + session', () => {
  // The course name is part of the file name so it self-identifies once copied out of its
  // course folder. The student deliverable stays Materi.md (via `render`) — build never touches it.
  writeFileSync(join(dir, 'named.md'), approve(MINIMAL.replace('course: Business Intelligence Systems', 'course: Web Application Development'), '2026-09-04'));
  const { status, out } = run(['build', '--lang', 'en', 'named.md'], dir);
  assert.equal(status, 0, out);
  const base = 'Web Application Development - Sesi 01 - Slides';
  assert.ok(existsSync(join(dir, `${base}.html`)), 'the reveal.js deck');
  assert.ok(existsSync(join(dir, `${base} - Student.pdf`)), 'student PDF');
  assert.ok(!existsSync(join(dir, `${base} - Instructor.pdf`)), 'no instructor PDF: the naskah is the instructor record');
  assert.ok(!existsSync(join(dir, `${base}.md`)), 'no Slidev source is written');
  assert.ok(!existsSync(join(dir, `${base}.pptx`)), 'no PPTX export');
});

test('build PDFs are real PDFs', () => {
  writeFileSync(join(dir, 'ex.md'), approve(MINIMAL, '2026-09-04'));
  assert.equal(run(['build', '--lang', 'en', 'ex.md'], dir).status, 0);
  assert.equal(readFileSync(join(dir, STUDENT_PDF)).subarray(0, 5).toString(), '%PDF-');
});

test('a missing workspace fails loudly, names the install command, and writes no HTML', () => {
  const fresh = mkdtempSync(join(tmpdir(), 'rps-deck-nows-'));
  writeFileSync(join(fresh, 'ex3.md'), approve(MINIMAL, '2026-09-04'));
  const { status, out } = run(['build', '--lang', 'en', 'ex3.md'], fresh, { RPS_DECK_REVEAL_DIR: join(fresh, 'no-such-reveal-ws') });
  assert.notEqual(status, 0, out);
  assert.match(out, /npm install/);
  assert.ok(!existsSync(join(fresh, 'Business Intelligence Systems - Sesi 01 - Slides.html')), 'no HTML without its PDFs');
});

// ── language gate (ADR 0011) ──────────────────────────────────────────────────
// The naskah is English. `build` asks which deck language to emit: en, id or bilingual.
// id and bilingual read a reviewed translation file beside the naskah, keyed by a hash of
// each slide's English text, so a changed slide cannot ship an old translation.

const LANG_DIR = mkdtempSync(join(tmpdir(), 'rps-deck-lang-'));
const LANG_NAME = 'Sesi 01 - Naskah.md';
const TRANSLATIONS = 'Sesi 01 - Naskah.id.json';
const EN_BASE = 'Business Intelligence Systems - Sesi 01 - Slides';
const ID_BASE = 'Business Intelligence Systems - Sesi 01 - Slides - id';
const BI_BASE = 'Business Intelligence Systems - Sesi 01 - Slides - bilingual';
writeFileSync(join(LANG_DIR, LANG_NAME), approve(MINIMAL, '2026-09-04'));
const fillTranslations = (fill) => {
  const file = join(LANG_DIR, TRANSLATIONS);
  const data = JSON.parse(readFileSync(file, 'utf8'));
  fill(data.slides);
  writeFileSync(file, JSON.stringify(data, null, 2));
};

test('build with no --lang and no terminal refuses, names the three choices, and writes nothing', () => {
  const { status, out } = run(['build', LANG_NAME], LANG_DIR);
  assert.equal(status, 1, out);
  assert.match(out, /--lang/);
  assert.match(out, /en.*id.*bilingual/);
  assert.ok(!existsSync(join(LANG_DIR, `${EN_BASE}.html`)));
});

test('build --lang en emits the English deck, as before', () => {
  const { status, out } = run(['build', '--lang', 'en', LANG_NAME], LANG_DIR);
  assert.equal(status, 0, out);
  assert.ok(existsSync(join(LANG_DIR, `${EN_BASE}.html`)));
  assert.ok(existsSync(join(LANG_DIR, `${EN_BASE} - Student.pdf`)));
});

test('translate writes a skeleton with one entry per slide and no text filled in', () => {
  const { status, out } = run(['translate', LANG_NAME, 'id'], LANG_DIR);
  assert.equal(status, 0, out);
  const data = JSON.parse(readFileSync(join(LANG_DIR, TRANSLATIONS), 'utf8'));
  assert.equal(data.lang, 'id');
  assert.equal(Object.keys(data.slides).length, 2);
  assert.match(data.slides['1'].sha, /^[0-9a-f]{64}$/);
  assert.equal(data.slides['1'].title, '');
});

test('build --lang id refuses while a translation field is still empty', () => {
  const { status, out } = run(['build', '--lang', 'id', LANG_NAME], LANG_DIR);
  assert.equal(status, 1, out);
  assert.match(out, /slide 1 title has no id translation/);
  assert.ok(!existsSync(join(LANG_DIR, `${ID_BASE}.html`)), 'nothing written');
});

test('build --lang id without any translation file names the file it needs', () => {
  const bare = mkdtempSync(join(tmpdir(), 'rps-deck-notr-'));
  writeFileSync(join(bare, LANG_NAME), approve(MINIMAL, '2026-09-04'));
  const { status, out } = run(['build', '--lang', 'id', LANG_NAME], bare);
  assert.equal(status, 1, out);
  assert.match(out, /Sesi 01 - Naskah\.id\.json/);
  assert.match(out, /translate/);
});

test('build --lang id reports a translation file that is not JSON, without a stack trace', () => {
  const bad = mkdtempSync(join(tmpdir(), 'rps-deck-badjson-'));
  writeFileSync(join(bad, LANG_NAME), approve(MINIMAL, '2026-09-04'));
  writeFileSync(join(bad, TRANSLATIONS), '{ not json');
  const { status, out } = run(['build', '--lang', 'id', LANG_NAME], bad);
  assert.equal(status, 1, out);
  assert.match(out, /Sesi 01 - Naskah\.id\.json is not valid JSON/);
  assert.ok(!/\n\s+at /.test(out), 'no stack frames');
});

test('build --lang id emits an Indonesian deck once the translation is filled', () => {
  fillTranslations((slides) => {
    slides['1'].title = 'Judul';
    slides['1'].unit = 'U1 · Pembuka';
    slides['1'].konten = 'LEAD: Business Intelligence Systems';
    slides['2'].title = 'Malam ini';
    slides['2'].konten = '- Pembuka';
  });
  const { status, out } = run(['build', '--lang', 'id', LANG_NAME], LANG_DIR);
  assert.equal(status, 0, out);
  const page = readFileSync(join(LANG_DIR, `${ID_BASE}.html`), 'utf8');
  assert.match(page, /<html lang="id">/);
  assert.ok(page.includes('Malam ini'), 'Indonesian slide title');
  assert.ok(!page.includes('>Tonight<'), 'English title is not shown');
  assert.ok(existsSync(join(LANG_DIR, `${ID_BASE} - Student.pdf`)));
});

test('build --lang id refuses a translation whose English slide has changed since it was written', () => {
  const naskah = join(LANG_DIR, LANG_NAME);
  writeFileSync(naskah, approve(readFileSync(naskah, 'utf8').replace('- Opening', '- Opening, revised'), '2026-09-05'));
  const { status, out } = run(['build', '--lang', 'id', LANG_NAME], LANG_DIR);
  assert.equal(status, 1, out);
  assert.match(out, /slide 2 translation is stale/);
  writeFileSync(naskah, approve(MINIMAL, '2026-09-04'));
});

test('build --lang bilingual shows the English and Indonesian text together', () => {
  const { status, out } = run(['build', '--lang', 'bilingual', LANG_NAME], LANG_DIR);
  assert.equal(status, 0, out);
  const page = readFileSync(join(LANG_DIR, `${BI_BASE}.html`), 'utf8');
  assert.ok(page.includes('>Tonight<'), 'English shown');
  assert.ok(page.includes('Malam ini'), 'Indonesian shown');
  assert.match(page, /<div class="translation" lang="id">/);
});

test('build --lang bilingual puts the two languages side by side, so neither runs off the page', () => {
  const page = readFileSync(join(LANG_DIR, `${BI_BASE}.html`), 'utf8');
  assert.match(page, /<div class="bilingual"><div class="en">/);
  assert.match(page, /<div class="translation" lang="id">/);
});

// ── seam 1: renderRevealHtml and renderPrintHtml ─────────────────────────────

const REVEAL_SRC = `---
course: Business Intelligence Systems
session: 1
topic: Pengantar BI
slot-start: "18:15"
slot-minutes: 105
---

### SLIDE 1 · Title
**UNIT** — U1 · Opening
**VISUAL** — no picture here.
**KONTEN**
# Own heading
- one
- two
**NOTES** \`[min 000 · 18:15]\` Welcome the class.

### SLIDE 2 · Lab
**VISUAL** — table.
**KONTEN**
| a | b |
| :---- | :---- |
| 1 | 2 |
**HOLD**
**NOTES** \`[min 005 · 18:20]\` Hold the screen.

### SLIDE 3 · Closing
**UNIT** — U2 · Closing
**VISUAL** — x.
**KONTEN**
Thank you
**KONTEN-MAHASISWA**
Thank you, student copy
**NOTES** \`[min 010 · 18:25]\` Done.
`;
const revealSpec = () => parseSpec(REVEAL_SRC);
const html = () => renderRevealHtml(revealSpec());
const studentPrint = () => renderPrintHtml(revealSpec(), { audience: 'student' });

test('reveal: KONTEN is rendered as Markdown into its slide', () => {
  const page = html();
  assert.match(page, /<section data-slide="1">[\s\S]*<h1>Own heading<\/h1>[\s\S]*<li>one<\/li>/);
});

test('reveal: NOTES appear only in the speaker-notes aside, with the stamp', () => {
  const page = html();
  assert.ok(page.includes('<aside class="notes">[min 000 · 18:15] Welcome the class.</aside>'));
  assert.equal(page.split('Welcome the class.').length - 1, 1, 'notes once, nowhere else');
  assert.ok(!page.includes('no picture here'), 'VISUAL is not rendered');
});

test('reveal: HOLD becomes a hold class, and only on the HOLD slide', () => {
  const page = html();
  assert.equal(page.split('<section class="hold"').length - 1, 1);
  assert.match(page, /<section class="hold" data-slide="2">/);
});

test('reveal: each UNIT start emits one section divider', () => {
  assert.equal(html().split('class="section-divider"').length - 1, 2);
  assert.match(html(), /<section class="section-divider"><h1>U1 · Opening<\/h1><\/section>/);
});

test('reveal: the HTML is self-contained — no link tags, no remote src or href', () => {
  const page = html();
  assert.ok(!/<link\b/i.test(page), 'no stylesheet link');
  assert.ok(!/\b(src|href)=["']https?:/i.test(page), 'no remote asset');
});

test('reveal: inlined scripts are balanced, so no vendored string ends the page early', () => {
  const page = html();
  assert.equal(page.split('</script>').length - 1, 3, 'reveal.js, notes plugin and the init script');
  assert.equal(page.split('</script').length - 1, 3, 'no bare closing tag inside the inlined JS');
});

test('reveal: the deck initialises reveal.js with the notes plugin', () => {
  assert.match(html(), /Reveal\.initialize\(\{[^}]*plugins: \[RevealNotes\]/);
});

test('reveal: output is deterministic', () => {
  assert.equal(html(), html());
  assert.ok(!/\d{4}-\d{2}-\d{2}T/.test(html()), 'no timestamps');
});

test('print: the student PDF has slide and divider pages and no speaker notes', () => {
  // 3 slides + 2 unit dividers = 5 pages.
  const pages = (html) => html.match(/<section class="[^"]*print-page/g).length;
  assert.equal(pages(studentPrint()), 5);
  assert.ok(!studentPrint().includes('Welcome the class.'), 'no speaker notes reach the student copy');
  assert.ok(!studentPrint().includes('Hold the screen.'));
});

test('print: the student copy uses KONTEN-MAHASISWA where it is written', () => {
  assert.ok(studentPrint().includes('Thank you, student copy'));
  assert.ok(!studentPrint().includes('>Thank you<'), 'instructor KONTEN is replaced for students');
  assert.ok(html().includes('>Thank you<'), 'the instructor HTML keeps KONTEN');
});

// ── English slide text (ADR 0010) ─────────────────────────────────────────────

test('english: an Indonesian function word on screen is found; code spans are ignored', () => {
  assert.deepEqual(indonesianWords('Step 2a, Saya kerjakan: the table'), ['saya', 'kerjakan']);
  assert.deepEqual(indonesianWords('All English with `dan` in code'), []);
});

const ENGLISH_SRC = (title, konten, notes = 'Catatan dalam bahasa Indonesia.') => `---
course: Business Intelligence Systems
session: 1
slot-start: "18:15"
slot-minutes: 105
---

### SLIDE 1 · ${title}
**VISUAL** — x.
**KONTEN**
${konten}
**NOTES** \`[min 000 · 18:15]\` ${notes}
`;

test('english: an Indonesian title or KONTEN fails with its slide number', () => {
  const spec = parseSpec(ENGLISH_SRC('Pengantar dan Sesi', '- Pembuka yang tidak'));
  const errors = englishSlideErrors(spec);
  assert.equal(errors.length, 2, JSON.stringify(errors));
  assert.ok(errors.every((e) => e.slide === 1));
  assert.match(errors[1].message, /KONTEN is Indonesian .*ADR 0010/);
});

test('english: Indonesian speaker notes are allowed', () => {
  const spec = parseSpec(ENGLISH_SRC('Opening', '- Warm welcome, one line.', 'Sambut kelas dan tunggu sebentar.'));
  assert.deepEqual(englishSlideErrors(spec), []);
});

test('english: validate carries the English-only error, so check and build both refuse', () => {
  const messages = validate(parseSpec(ENGLISH_SRC('Pengantar dan Sesi', '- Pembuka yang tidak')));
  assert.ok(messages.some((e) => /title is Indonesian/.test(e.message)));
});

test('english: check refuses an Indonesian naskah from the command line', () => {
  writeFileSync(join(dir, 'idn.md'), ENGLISH_SRC('Pengantar dan Sesi', '- Pembuka yang tidak'));
  const { status, out } = run(['check', 'idn.md'], dir);
  assert.equal(status, 1, out);
  assert.match(out, /slide text is English/);
});

// ── status ───────────────────────────────────────────────────────

const courseDir = mkdtempSync(join(tmpdir(), 'rps-deck-status-'));
// Sesi 01: session note only — no naskah yet.
writeFileSync(join(courseDir, 'Sesi 01 - Intro.md'), '# Intro\n');
// Sesi 02: naskah drafted, never approved.
writeFileSync(join(courseDir, 'Sesi 02 - Architecture.md'), '# Architecture\n');
writeFileSync(join(courseDir, 'Sesi 02 - Naskah.md'), MINIMAL);
// Sesi 03: approved, built — slides and materi both on disk.
writeFileSync(join(courseDir, 'Sesi 03 - Warehousing.md'), '# Warehousing\n');
writeFileSync(join(courseDir, 'Sesi 03 - Naskah.md'), approve(MINIMAL, '2026-09-04'));
writeFileSync(join(courseDir, 'Sesi 03 - Slides.html'), '<html></html>');
writeFileSync(join(courseDir, 'Sesi 03 - Materi.md'), '# Materi\n');
// Sesi 04: approved, then edited — stale.
writeFileSync(join(courseDir, 'Sesi 04 - ETL.md'), '# ETL\n');
writeFileSync(join(courseDir, 'Sesi 04 - Naskah.md'), approve(MINIMAL, '2026-09-04').replace('20:00.', '20:05.'));

test('status reports one row per sesi: missing, draft, approved, stale', () => {
  const { status, out } = run(['status', courseDir], dir);
  assert.equal(status, 0, out);
  assert.match(out, /Sesi 01.*missing/);
  assert.match(out, /Sesi 02.*draft/);
  assert.match(out, /Sesi 03.*approved/);
  assert.match(out, /Sesi 04.*stale/);
});

test('status reports whether Slides and Materi were built', () => {
  const { out } = run(['status', courseDir], dir);
  const sesi03 = out.split('\n').find((line) => line.includes('Sesi 03'));
  assert.match(sesi03, /slides.*yes/i);
  assert.match(sesi03, /materi.*yes/i);
  const sesi01 = out.split('\n').find((line) => line.includes('Sesi 01'));
  assert.match(sesi01, /slides.*no/i);
  assert.match(sesi01, /materi.*no/i);
});

test('status finds Slides built under a course-prefixed filename too', () => {
  writeFileSync(join(courseDir, 'Sesi 05 - OLAP.md'), '# OLAP\n');
  writeFileSync(join(courseDir, 'Sesi 05 - Naskah.md'), approve(MINIMAL, '2026-09-04'));
  writeFileSync(join(courseDir, 'Business Intelligence Systems - Sesi 05 - Slides.html'), '<html></html>');
  const { out } = run(['status', courseDir], dir);
  const sesi05 = out.split('\n').find((line) => line.includes('Sesi 05'));
  assert.match(sesi05, /slides.*yes/i);
});

test('status counts the Slides.html that build writes as the deck', () => {
  writeFileSync(join(courseDir, 'Sesi 07 - Snow.md'), '# Snow\n');
  writeFileSync(join(courseDir, 'Sesi 07 - Slides.html'), '<html></html>');
  const sesi07 = run(['status', courseDir], dir).out.split('\n').find((line) => line.includes('Sesi 07'));
  assert.match(sesi07, /slides.*yes/i);
});

test('status names the lowest-numbered sesi with no approved naskah', () => {
  const { out } = run(['status', courseDir], dir);
  assert.match(out.trim().split('\n').at(-1), /Sesi 01/);
});

test('status never fails the process, even on a bad path', () => {
  const { status } = run(['status', join(courseDir, 'does-not-exist')], dir);
  assert.equal(status, 0);
});

// \u2500\u2500 DUR + restamp \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

const DURSPEC = `---
slot-start: "18:15"
slot-minutes: 20
---

### SLIDE 1 · Satu
**DUR** 0
**VISUAL** — a
**KONTEN**
x
**NOTES** catatan satu

### SLIDE 2 · Dua
**DUR** 8
**VISUAL** — b
**KONTEN**
y
**NOTES** catatan dua

### SLIDE 3 · Tiga
**DUR** 12
**VISUAL** — c
**KONTEN**
z
**NOTES** \`[min 999 · 09:99]\` catatan tiga
`;

test('DUR is parsed as minutes', () => {
  const spec = parseSpec(DURSPEC);
  assert.deepEqual(spec.slides.map((s) => s.dur), [0, 8, 12]);
});

test('restamp computes cumulative offsets and clocks from slot-start', () => {
  const { text, errors } = restamp(DURSPEC);
  assert.deepEqual(errors, []);
  const stamps = [...text.matchAll(/\[min (\d{3}) · (\d{2}:\d{2})\]/g)].map((m) => `${m[1]}·${m[2]}`);
  // 0 \u2192 18:15, then +0 \u2192 18:15, then +8 \u2192 18:23
  assert.deepEqual(stamps, ['000·18:15', '000·18:15', '008·18:23']);
});

test('restamp replaces an existing stamp rather than doubling it', () => {
  const { text } = restamp(DURSPEC);
  assert.ok(!text.includes('999'), 'the stale stamp is gone');
  assert.equal((text.match(/\[min /g) ?? []).length, 3, 'one stamp per slide');
  assert.ok(text.includes('catatan tiga'), 'note text survives');
});

test('restamp is idempotent', () => {
  const once = restamp(DURSPEC).text;
  assert.equal(restamp(once).text, once);
});

test('a DUR total that misses the slot is an error naming the gap', () => {
  const short = DURSPEC.replace('**DUR** 12', '**DUR** 5');
  const { errors } = restamp(short);
  assert.equal(errors.length, 1);
  assert.match(errors[0].message, /13.*20|kurang|short|7/i);
});

test('validate checks the DUR total when DUR is present', () => {
  const short = DURSPEC.replace('**DUR** 12', '**DUR** 5');
  assert.match(validate(parseSpec(short)).map((e) => e.message).join(' | '), /DUR/);
});

test('a spec with no DUR keeps hand-authored stamp validation', () => {
  // MINIMAL has authored stamps and no DUR \u2014 it must still validate clean.
  assert.deepEqual(validate(parseSpec(MINIMAL)), []);
});

// \u2500\u2500 render \u2192 materi.md \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

test('materi.md carries slide content but no notes or visual directives', () => {
  const md = renderMateri(MINIMAL);
  assert.ok(md.includes('Title'), 'slide titles survive');
  assert.ok(md.includes('LEAD: Business Intelligence Systems'), 'konten survives');
  assert.ok(!md.includes('**NOTES**'), 'no NOTES field');
  assert.ok(!md.includes('Biarkan tampil'), 'no note text anywhere');
  assert.ok(!md.includes('**VISUAL**'), 'no VISUAL field');
  assert.ok(!md.includes('tabel 3 kolom'), 'no visual text anywhere');
});

test('materi.md says it is generated, so nobody edits the wrong file', () => {
  const md = renderMateri(MINIMAL);
  assert.match(md, /generated|dihasilkan/i);
  assert.match(md, /naskah/i);
});

test('materi.md uses KONTEN-MAHASISWA where the naskah provides one', () => {
  const src = MINIMAL.replace('LEAD: Business Intelligence Systems',
    'TODO UKUR SEBELUM KELAS\n**KONTEN-MAHASISWA**\nVEIL ditampilkan di kelas');
  const md = renderMateri(src);
  assert.ok(!md.includes('UKUR SEBELUM KELAS'), 'instructor placeholder stays out');
  assert.ok(md.includes('ditampilkan di kelas'), 'student override is used');
});

// \u2500\u2500 approval \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

test('approve stamps status and a hash of the content', () => {
  const approved = approve(MINIMAL, '2026-09-04');
  assert.match(approved, /status: approved/);
  assert.match(approved, /approved-sha256: [0-9a-f]{64}/);
  assert.match(approved, /approved-on: 2026-09-04/);
  assert.equal(approvalState(approved).state, 'approved');
});

test('editing after approval revokes it', () => {
  const approved = approve(MINIMAL, '2026-09-04');
  const edited = approved.replace('Katakan sesi selesai 20:00.', 'Katakan sesi selesai 20:05.');
  const after = approvalState(edited);
  assert.equal(after.state, 'stale');
  assert.match(after.message, /changed|berubah|stale/i);
});

test('an unapproved naskah reports as such', () => {
  assert.equal(approvalState(MINIMAL).state, 'unapproved');
});

test('re-approving after an edit restores the match', () => {
  const edited = approve(MINIMAL, '2026-09-04').replace('20:00.', '20:05.');
  assert.equal(approvalState(approve(edited, '2026-09-05')).state, 'approved');
});

// \u2500\u2500 RPS contract \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

const RPS = `# RPS

**Rencana Pembelajaran Mingguan**

|  Sesi  |  Bobot  | CPMK | Sub-CPMK | Penilaian | Metode | Materi |
| :----: | :-----: | :--: | :------- | :-------- | :----- | :----- |
| **1**  |   2%    |  1   | Mahasiswa mampu menjelaskan peran BI. | Inventaris keputusan (D0) | Ceramah interaktif | Pengantar BI; OLTP vs OLAP |
| **2**  |   2%    | 1, 5 | Mahasiswa mampu membandingkan arsitektur. | Delapan pertanyaan bisnis (D1) | Fishbowl debate | Arsitektur BI; lakehouse |

**Rubrik Penilaian Artefak Mingguan**

| Kriteria | Bobot | 0 | 1 | 2 |
| :---- | :---: | :---- | :---- | :---- |
| Fungsionalitas / kebenaran | 50% | tidak jalan | jalan sebagian | memenuhi |
| Kualitas & konvensi | 20% | mengabaikan | sebagian | konsisten |

| BOBOT PENILAIAN UAS 25% UTS 25% |
| :---- |

**Ketentuan Penilaian & Kedisiplinan**

| PUSTAKA UTAMA Kimball, R. & Ross, M. (2013). |
| :---- |
`;

test('parseRps finds the weekly row by column signature, not by heading', () => {
  const { row } = parseRps(RPS, 2);
  assert.equal(row.sesi, 2);
  assert.equal(row.bobot, '2%');
  assert.equal(row.cpmk, '1, 5');
  assert.match(row.subCpmk, /membandingkan arsitektur/);
  assert.equal(row.penilaian, 'Delapan pertanyaan bisnis (D1)');
  assert.equal(row.metode, 'Fishbowl debate');
  assert.match(row.materi, /lakehouse/);
});

test('parseRps splits Materi into the topics research would cover', () => {
  assert.deepEqual(parseRps(RPS, 2).row.materiTopics, ['Arsitektur BI', 'lakehouse']);
});

test('a 6-column RPS without a CPMK column still parses', () => {
  // SDLC and WAD omit the CPMK column entirely; only BI has it. Map by header name,
  // never by position.
  const six = RPS
    .replace('|  Sesi  |  Bobot  | CPMK | Sub-CPMK | Penilaian | Metode | Materi |',
             '| Sesi | Bobot | Sub-CPMK | Penilaian | Metode | Materi |')
    .replace('| :----: | :-----: | :--: | :------- | :-------- | :----- | :----- |',
             '| :--- | :--- | :--- | :--- | :--- | :--- |')
    .replace('| **1**  |   2%    |  1   | Mahasiswa mampu menjelaskan peran BI. |',
             '| **1** | 2% | Mahasiswa mampu menjelaskan peran BI. |')
    .replace('| **2**  |   2%    | 1, 5 | Mahasiswa mampu membandingkan arsitektur. |',
             '| **2** | 2% | Mahasiswa mampu membandingkan arsitektur. |');
  const { row } = parseRps(six, 2);
  assert.equal(row.sesi, 2);
  assert.equal(row.bobot, '2%');
  assert.equal(row.cpmk, '', 'no CPMK column means no CPMK, not a shifted column');
  assert.match(row.subCpmk, /membandingkan arsitektur/);
  assert.equal(row.penilaian, 'Delapan pertanyaan bisnis (D1)');
  assert.match(row.materi, /lakehouse/);
});

test('parseRps extracts the rubric', () => {
  const { rubric } = parseRps(RPS, 1);
  assert.equal(rubric.length, 2);
  assert.deepEqual(rubric[0], { kriteria: 'Fungsionalitas / kebenaran', bobot: '50%' });
});

test('parseRps reports where the prose blocks are, for the agent to read', () => {
  const { blocks } = parseRps(RPS, 1);
  assert.ok(blocks.bobot > 0, 'Bobot Penilaian located');
  assert.ok(blocks.ketentuan > 0, 'Ketentuan located');
  assert.ok(blocks.pustaka > 0, 'Pustaka located');
});

test('asking for a session the RPS does not define is an error, not a guess', () => {
  assert.throws(() => parseRps(RPS, 9), /sesi 9/i);
});

// \u2500\u2500 seam 2c: checkVerbatimSubCpmk (ticket 10) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

test('a verbatim quote passes', () => {
  const official = 'Mahasiswa mampu menjelaskan peran BI dalam pengambilan keputusan.';
  assert.deepEqual(checkVerbatimSubCpmk(official, official), []);
});

test('a paraphrase fails, naming both texts', () => {
  const official = 'Mahasiswa mampu menjelaskan peran BI dalam pengambilan keputusan.';
  const quoted = 'Mahasiswa dapat menerangkan peran BI dalam keputusan bisnis.';
  const errors = checkVerbatimSubCpmk(quoted, official);
  assert.equal(errors.length, 1);
  assert.match(errors[0].message, /not verbatim/);
  assert.ok(errors[0].message.includes(quoted), 'names the quoted text');
  assert.ok(errors[0].message.includes(official), 'names the official text');
});

test('a whitespace-only difference (line-wrapped quote) passes', () => {
  const official = 'Mahasiswa mampu membangun pemuatan data yang idempoten untuk satu dimensi dan satu fact table.';
  const quoted = 'Mahasiswa mampu membangun pemuatan data\nyang idempoten   untuk satu dimensi dan satu fact table.  ';
  assert.deepEqual(checkVerbatimSubCpmk(quoted, official), []);
});

// \u2500\u2500 extraction \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500

const DOC = ['# Plan', '', 'intro line', '', '## Problem Statement', '',
  'The sync fails silently.', '', '### Detail', 'nested stays', '', '## Business Requirements', '',
  'BR-01 something', '', '## Appendix', 'ignored'].join('\n');

test('extract pulls one section, including its nested subsections', () => {
  const out = extract(DOC, { section: 'Problem Statement' });
  assert.match(out, /## Problem Statement/);
  assert.match(out, /sync fails silently/);
  assert.match(out, /nested stays/, 'a deeper heading belongs to the section');
  assert.ok(!out.includes('BR-01'), 'stops at the next same-level heading');
  assert.ok(!out.includes('ignored'));
});

test('extract can take several sections, in document order', () => {
  const out = extract(DOC, { section: ['Business Requirements', 'Problem Statement'] });
  assert.ok(out.indexOf('Problem Statement') < out.indexOf('Business Requirements'), 'document order, not argument order');
  assert.match(out, /BR-01/);
  assert.ok(!out.includes('ignored'));
});

test('extract can take a line range instead', () => {
  const out = extract(DOC, { lines: '5-7' });
  assert.match(out, /Problem Statement/);
  assert.ok(!out.includes('# Plan'));
});

test('extract on a heading that is not there is an error, not an empty file', () => {
  assert.throws(() => extract(DOC, { section: 'Nonexistent' }), /Nonexistent/);
});

test('extract with no selector returns the document unchanged', () => {
  assert.equal(extract(DOC, {}), DOC);
});

// ── seam 6: prep + check --rps (rps-deck-slide-prep ticket 02) ────────────────

const rpsPath = join(dir, 'rps.md');
writeFileSync(rpsPath, RPS);

const withSub = (quote, session = 1) => MINIMAL.replace('session: 1', `session: ${session}\nsub-cpmk: "${quote}"`);
writeFileSync(join(dir, 'sub-ok.md'), withSub('Mahasiswa mampu menjelaskan peran BI.'));
writeFileSync(join(dir, 'sub-spaced.md'), withSub('Mahasiswa   mampu  menjelaskan peran  BI.'));
writeFileSync(join(dir, 'sub-paraphrase.md'), withSub('Mahasiswa menjelaskan peran BI secara singkat.'));
writeFileSync(join(dir, 'sub-nosesi.md'), withSub('Mahasiswa mampu menjelaskan peran BI.', 9));

test('check --rps passes a verbatim sub-cpmk quote', () => {
  const { status, out } = run(['check', 'sub-ok.md', '--rps', 'rps.md'], dir);
  assert.equal(status, 0, out);
  assert.match(out, /2 slides/);
});

test('check --rps passes a quote with collapsed whitespace — only whitespace is normalised', () => {
  const { status, out } = run(['check', 'sub-spaced.md', '--rps', 'rps.md'], dir);
  assert.equal(status, 0, out);
});

test('check --rps fails a paraphrase, naming both texts', () => {
  const { status, out } = run(['check', 'sub-paraphrase.md', '--rps', 'rps.md'], dir);
  assert.equal(status, 1);
  assert.match(out, /not verbatim/);
  assert.match(out, /quoted: "Mahasiswa menjelaskan peran BI secara singkat\."/);
  assert.match(out, /official: "Mahasiswa mampu menjelaskan peran BI\."/);
});

test('check --rps on a session the RPS lacks fails, naming the sesi', () => {
  const { status, out } = run(['check', 'sub-nosesi.md', '--rps', 'rps.md'], dir);
  assert.equal(status, 1);
  assert.match(out, /sesi 9 not found/);
});

test('sub-cpmk set without --rps warns and still passes', () => {
  const { status, out } = run(['check', 'sub-ok.md'], dir);
  assert.equal(status, 0, out);
  assert.match(out, /set but not verified/);
});

test('--rps without a sub-cpmk key hints and passes — old naskah are unaffected', () => {
  const { status, out } = run(['check', 'ok.md', '--rps', 'rps.md'], dir);
  assert.equal(status, 0, out);
  assert.match(out, /no sub-cpmk key/);
});

const prepCourseDir = mkdtempSync(join(tmpdir(), 'rps-deck-course-'));
writeFileSync(join(prepCourseDir, 'Sesi 01 - Naskah.md'), MINIMAL);

test('prep prints row, real slot and sesi state in one shot', () => {
  const { status, out } = run(['prep', '2', rpsPath, prepCourseDir]);
  assert.equal(status, 0, out);
  assert.match(out, /sesi 2 · bobot 2%/);
  assert.match(out, /sub-cpmk : Mahasiswa mampu membandingkan arsitektur\./);
  assert.match(out, /slot\s*: 18:15 · 105 min/);
  assert.match(out, /slot-start "18:15", slot-minutes 105/);
  assert.match(out, /no Sesi 2 files/);
});

test('prep resolves SDLC start by sesi parity', () => {
  const { status, out } = run(['prep', '2', rpsPath, prepCourseDir, '--course', 'Software Development Life Cycle']);
  assert.equal(status, 0, out);
  assert.match(out, /20:00 · 90 min/);
  assert.match(out, /parity/);
});

test('prep without a course or dir leaves the slot unresolved, naming what to pass', () => {
  const { status, out } = run(['prep', '1', rpsPath]);
  assert.equal(status, 0, out);
  assert.match(out, /unresolved/);
});

test('prep warns when the course is not in slots.json, the way check will refuse', () => {
  const { status, out } = run(['prep', '1', rpsPath, '--course', 'Underwater Basketweaving']);
  assert.equal(status, 0, out);
  assert.match(out, /not in slots\.json/);
});

writeFileSync(join(prepCourseDir, 'Sesi 02 - Naskah.md'), MINIMAL.replace('session: 1', 'session: 2'));

test('prep reports the sesi state when the naskah exists', () => {
  const { status, out } = run(['prep', '2', rpsPath, prepCourseDir]);
  assert.equal(status, 0, out);
  assert.match(out, /naskah draft/);
  assert.match(out, /slides no/);
  assert.match(out, /materi no/);
});

// ── seam 7: slide-load advisories (rps-deck-slide-prep ticket 03) ──────────────

const HEAVY = `---
course: Business Intelligence Systems
session: 1
slot-start: "18:15"
slot-minutes: 105
---

### SLIDE 1 · Dapur
**VISUAL** — banyak.
**KONTEN**
${'kata '.repeat(150).trim()}

| a | b |
| :--- | :--- |
${'| x | y |\n'.repeat(9)}- satu
${'- item\n'.repeat(6)}**NOTES** \`[min 000 · 18:15]\` n
`;

// 184 is the true count under the metric: the separator row is excluded and `|` becomes a
// space before splitting, so the fixture measures 150 + `| a | b |` (2) + 9 × `| x | y |`
// (18) + `- satu` (2) + 6 × `- item` (12). The old 177 expectation predated pipe stripping.
test('advisories fire past each threshold and name the measured number', () => {
  const advisories = slideLoadAdvisories(parseSpec(HEAVY));
  assert.equal(advisories.length, 3);
  assert.match(advisories[0].message, /184 words/);
  assert.match(advisories[1].message, /9 data rows/);
  assert.match(advisories[2].message, /7 items/);
});

test('a normal spec raises no advisory', () => {
  assert.deepEqual(slideLoadAdvisories(parseSpec(MINIMAL)), []);
});

// The threshold is not invented: 120 is the corpus 90th-percentile word count after pipes
// are stripped (measured 67/90/122 at p50/p75/p90). The message must keep naming the
// measurement it was set from, and the constant must stay that number.
test('the word threshold is the measured worst decile and the message says so', () => {
  assert.equal(LOAD_THRESHOLDS.words, 120);
  const [word] = slideLoadAdvisories(parseSpec(HEAVY));
  assert.match(word.message, /90th percentile is 122/);
});

writeFileSync(join(dir, 'heavy.md'), HEAVY);

test('check prints load advisories and still exits 0', () => {
  const { status, out } = run(['check', 'heavy.md'], dir);
  assert.equal(status, 0, out);
  assert.match(out, /load advisory/);
  assert.match(out, /slide 1: KONTEN is 184 words/);
});

// ── seam: the stubs content contract ─────────────────────────────────────────
//
// rps-deck's artifact is not only deck.mjs — the skill content in stubs/ is what agents
// load. Same contract as cakrawala's test: every relative path SKILL.md names ships, and
// the lesson-shape authoring contract stays linked from the authoring step.

const STUBS = join(HERE, 'stubs');
const skillMd = readFileSync(join(STUBS, 'SKILL.md'), 'utf8');

test('every reference, template or script SKILL.md names ships in stubs/', () => {
  for (const m of skillMd.matchAll(/`((?:references|templates|scripts)\/[^`]+)`/g)) {
    assert.ok(existsSync(join(STUBS, m[1])), `SKILL.md names ${m[1]} but it does not exist`);
  }
});

test('the flow is one fast path plus four gates, with no live "six steps" text left', () => {
  assert.ok(skillMd.includes('## The flow: one fast path, four gates'), 'SKILL.md flow heading');
  for (const gate of ['**Gate A', '**Gate B', '**Gate C', '**Gate D']) {
    assert.ok(skillMd.includes(gate), `missing ${gate}`);
  }
  assert.ok(!/six steps/i.test(skillMd), 'SKILL.md still says "six steps"');
  const agents = readFileSync(join(STUBS, 'AGENTS.md'), 'utf8');
  assert.ok(!/six steps/i.test(agents), 'stubs/AGENTS.md still says "six steps"');
});

test('the lesson shape stays linked from the authoring step', () => {
  assert.ok(existsSync(join(STUBS, 'references/lesson-shape.md')), 'lesson-shape.md missing');
  assert.ok(existsSync(join(STUBS, 'templates/lesson-arc.md')), 'lesson-arc.md missing');
  assert.ok(skillMd.includes('`references/lesson-shape.md`'), 'SKILL.md dropped the shape link');
  assert.ok(skillMd.includes('`templates/lesson-arc.md`'), 'SKILL.md dropped the scaffold link');
});

// A trailing ` # …` comment is documented frontmatter grammar (FORMAT.md) and the scaffold
// uses it for the slot-truth reminders. Comments must not leak into values.
test('frontmatter strips inline comments, quoted or bare', () => {
  const { frontmatter } = parseSpec(`---
slot-start: "18:15"      # the real slot
slot-minutes: 105        # the real minutes
topic: "BI # 1"          # a quoted value containing # stays whole
---

### SLIDE 1 · X
**VISUAL** — v.
**KONTEN**
k
**NOTES** n
`);
  assert.equal(frontmatter['slot-start'], '18:15');
  assert.equal(frontmatter['slot-minutes'], 105);
  assert.equal(frontmatter['topic'], 'BI # 1');
});

// The scaffold itself must be grammatical: fill its placeholders with a real course and
// slot, adjust one DUR so Σ DUR = slot-minutes, restamp, and check passes — proof that
// the arc's shape and FORMAT's grammar agree, which is the whole point of the template.
test('a filled lesson-arc scaffold passes restamp and check', () => {
  const scaffold = readFileSync(join(STUBS, 'templates/lesson-arc.md'), 'utf8');
  const dirArc = mkdtempSync(join(tmpdir(), 'rps-deck-arc-'));
  const filled = scaffold
    .replace('COURSE-AS-SLOTS-JSON-KEYS-IT', 'Business Intelligence Systems')
    .replace('session: N', 'session: 1')
    .replace('slot-start: "HH:MM"', 'slot-start: "18:15"')
    .replace('slot-minutes: NN', 'slot-minutes: 105')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace('**DUR** 30', '**DUR** 39'); // placeholders sum to 96; the lab takes the 9 to reach 105
  const file = join(dirArc, 'Sesi 01 - Naskah.md');
  writeFileSync(file, filled);
  const stamp = run(['restamp', file], dirArc);
  assert.equal(stamp.status, 0, stamp.out);
  assert.match(stamp.out, /10 slides/);
  const checked = run(['check', file], dirArc);
  assert.equal(checked.status, 0, checked.out);
  assert.match(checked.out, /10 slides, clock consistent/);
});

// ── motion blocks (ADR 0012) ─────────────────────────────────────────────────

import { motionBlocks, motionBlockErrors } from './motion.mjs';

const motionSpec = (konten) => parseSpec(`---
course: Test
session: 1
topic: Motion
slot-start: "18:15"
slot-minutes: 2
---

### SLIDE 1 · Demo
**UNIT** — U1 · Motion
**DUR** 2
**VISUAL** — v
**KONTEN**
${konten}
**NOTES** \`[min 000 · 18:15]\` Speak.
`);

const QUIZ = '```quiz\n{"question":"Which?","options":["A","B"],"answer":1,"why":"Because **B**."}\n```';

test('motion: a valid quiz, steps and story block pass validation', () => {
  const blocks = motionBlocks([QUIZ, '```steps\n[{"title":"t","body":"b"}]\n```', '```story\n[{"who":"Rina","say":"Hi"}]\n```'].join('\n'));
  assert.deepEqual(blocks.map((b) => b.lang), ['quiz', 'steps', 'story']);
  for (const block of blocks) assert.deepEqual(motionBlockErrors(block), [], block.lang);
});

test('motion: check names the block that is broken', () => {
  const errs = motionBlockErrors({ lang: 'quiz', body: '{"question":"Q","options":["A","B"],"answer":5,"why":"w"}' });
  assert.match(errs.join(' '), /"answer" must be the index/);
  assert.match(motionBlockErrors({ lang: 'steps', body: '{nope' })[0], /not valid JSON/);
  assert.match(motionBlockErrors({ lang: 'story', body: '[]' })[0], /1–6 items/);
});

test('motion: a slide with two motion blocks is refused, one per slide', () => {
  const errs = validate(motionSpec(`${QUIZ}\n${QUIZ}`));
  assert.ok(errs.some((e) => /more than one motion block/.test(e.message)), JSON.stringify(errs));
});

test('motion: the instructor deck plays a quiz click by click; the student PDF shows it whole', () => {
  const spec = motionSpec(QUIZ);
  const live = renderRevealHtml(spec);
  assert.match(live, /<li class="opt fragment highlight-green" data-fragment-index="1">\s*<p>B<\/p>/, 'answer is a fragment');
  assert.match(live, /<li class="opt">\s*<p>A<\/p>/, 'wrong options are not fragments');
  assert.ok(live.includes('<div class="why fade-in fragment" data-fragment-index="1">'), 'reason appears on the same click');
  const still = renderPrintHtml(spec);
  assert.match(still, /<li class="opt answer-key">\s*<p>B<\/p>/, 'print marks the answer');
  assert.ok(!/data-fragment-index/.test(still), 'print has no fragments');
});

test('motion: steps and story render one fragment per item, all shown in print', () => {
  const spec = motionSpec('```steps\n[{"title":"One","body":"a"},{"title":"Two","body":"b"}]\n```');
  const live = renderRevealHtml(spec);
  assert.ok(live.includes('<div class="step fade-in fragment" data-fragment-index="2"><h3>Two</h3>'));
  assert.ok(!live.includes('<section class="step'), 'steps are divs, so reveal does not read them as nested slides');
  assert.ok(!/data-fragment-index/.test(renderPrintHtml(spec)));
});

test('motion: a Markdown code block that is not a motion kind is unchanged', () => {
  const page = renderRevealHtml(motionSpec('```mermaid\ngraph TD\n```'));
  assert.ok(page.includes('<pre><code class="language-mermaid">graph TD'));
});

test('motion: the Materi handout shows the quiz and steps as text, with no JSON and the answer marked', () => {
  const konten = [QUIZ, '```steps\n[{"title":"One","body":"a"}]\n```'].join('\n');
  const source = `---
course: Test
session: 1
topic: Motion
slot-start: "18:15"
slot-minutes: 2
---

### SLIDE 1 · Demo
**UNIT** — U1 · Motion
**DUR** 2
**VISUAL** — v
**KONTEN**
${konten}
**NOTES** \`[min 000 · 18:15]\` Speak.
`;
  const materi = renderMateri(source);
  assert.ok(!materi.includes('```'), 'no code fence in the handout');
  assert.ok(!materi.includes('"options"'), 'no JSON in the handout');
  assert.match(materi, /- \*\*B\.\*\* B \(jawaban\)/);
  assert.match(materi, /\*\*Mengapa:\*\* Because \*\*B\*\*\./);
  assert.match(materi, /1\. \*\*One\.\*\* a/);
});

test('motion: the Indonesian deck refuses a slide that holds a motion block', () => {
  const spec = motionSpec(QUIZ);
  const data = { lang: 'id', slides: { 1: { sha: slideSha(spec.slides[0]), title: 'x', konten: 'y' } } };
  const errs = translationErrors(spec, data, 'id');
  assert.ok(errs.some((e) => /motion block, which the id deck does not render/.test(e.message)), JSON.stringify(errs));
});

if (failed.length) {
  // The summary has to be unmissable: a bare pass count printed alongside failures once
  // let a red suite be reported as green.
  console.error(`\n✗ ${failed.length} FAILED, ${passed} passed`);
  for (const name of failed) console.error(`    ✗ ${name}`);
} else {
  console.log(`\n✓ ${passed} passed`);
}
