#!/usr/bin/env node
// @ts-check
// Content-contract test for the cakrawala skill — the one gate that makes sense for a
// tool with no CLI and no state. Its artifact IS the skill content, so what gets pinned
// is the contract between SKILL.md and what ships in stubs/:
//
//  1. Every relative reference/, templates/ and scripts/ path SKILL.md names exists.
//  2. The three assessment-discipline references stay linked from the sections that own
//     them: rubric-quality and assessment-validity from Part 2, feedback-standard from
//     the Part 1 Nilai on-ramp. (Skill drift is how a discipline silently retires.)
//
// Run with: node test.mjs — install.sh runs this and refuses to install on failure.

import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const STUBS = join(ROOT, 'stubs');
const SKILL = join(STUBS, 'SKILL.md');
const skill = readFileSync(SKILL, 'utf8');

let failed = 0;
const fail = (msg) => { console.error(`FAIL ${msg}`); failed += 1; };

// 1. Every relative artifact path SKILL.md names must ship in stubs/.
const pathRe = /`((?:references|templates|scripts)\/[^`]+)`/g;
for (const m of skill.matchAll(pathRe)) {
  if (!existsSync(join(STUBS, m[1]))) fail(`SKILL.md names ${m[1]} but it does not exist`);
}

// 2. The assessment-discipline references stay linked where their sections own them.
const part2 = skill.indexOf('## Part 2');
if (part2 === -1) fail('## Part 2 heading vanished from SKILL.md');

const inPart2 = ['references/rubric-quality.md', 'references/assessment-validity.md'];
for (const ref of inPart2) {
  const at = skill.indexOf(`\`${ref}\``);
  if (at === -1) fail(`SKILL.md no longer links ${ref}`);
  else if (part2 !== -1 && at < part2) fail(`${ref} must be linked from Part 2, not before it`);
  if (!existsSync(join(STUBS, ref))) fail(`${ref} missing from stubs/`);
}

const fbAt = skill.indexOf('`references/feedback-standard.md`');
if (fbAt === -1) fail('SKILL.md no longer links references/feedback-standard.md');
else if (part2 !== -1 && fbAt > part2) fail('references/feedback-standard.md must be linked from the Nilai on-ramp, not Part 2');
if (!existsSync(join(STUBS, 'references/feedback-standard.md'))) fail('references/feedback-standard.md missing from stubs/');

if (failed > 0) {
  console.error(`\n${failed} content-contract failure(s) in ${SKILL}`);
  process.exit(1);
}
console.log('cakrawala content contract holds: every named artifact ships, disciplines stay linked.');
