// Motion blocks for KONTEN (ADR 0012). A fenced block whose info string is `quiz`, `steps` or
// `story` holds JSON. The instructor deck plays it click by click through reveal.js fragments.
// The student PDF prints the same block with every step shown, and the quiz answer marked.

export const MOTION_LANGS = ['quiz', 'steps', 'story'];

const FENCE_RE = /^```(quiz|steps|story)[ \t]*\n([\s\S]*?)\n```[ \t]*$/gm;

/** Every motion block in a KONTEN text: its kind and its raw JSON body. */
export function motionBlocks(text) {
  return [...(text ?? '').matchAll(FENCE_RE)].map((m) => ({ lang: m[1], body: m[2] }));
}

const LIMITS = { quiz: [2, 4], steps: [1, 4], story: [1, 6] };

const isText = (value) => typeof value === 'string' && value.trim() !== '';

/** Every reason one block cannot render. An empty list means the block is valid. */
export function motionBlockErrors({ lang, body }) {
  let data;
  try {
    data = JSON.parse(body);
  } catch (err) {
    return [`\`${lang}\` block is not valid JSON (${err.message})`];
  }
  if (lang === 'quiz') {
    const errors = [];
    if (!data || typeof data !== 'object' || Array.isArray(data)) return ['`quiz` block must be a JSON object'];
    if (!isText(data.question)) errors.push('`quiz` needs a non-empty "question"');
    if (!isText(data.why)) errors.push('`quiz` needs a non-empty "why"');
    const options = Array.isArray(data.options) ? data.options : [];
    const [low, high] = LIMITS.quiz;
    if (options.length < low || options.length > high || !options.every(isText)) {
      errors.push(`\`quiz\` needs ${low}–${high} non-empty "options"`);
    }
    if (!Number.isInteger(data.answer) || data.answer < 0 || data.answer >= options.length) {
      errors.push('`quiz` "answer" must be the index of one option, counting from 0');
    }
    return errors;
  }
  const items = Array.isArray(data) ? data : null;
  const [low, high] = LIMITS[lang];
  if (!items || items.length < low || items.length > high) return [`\`${lang}\` block must be a JSON array of ${low}–${high} items`];
  const need = lang === 'steps' ? ['title', 'body'] : ['who', 'say'];
  for (const [i, item] of items.entries()) {
    for (const key of need) if (!isText(item?.[key])) return [`\`${lang}\` item ${i + 1} needs a non-empty "${key}"`];
  }
  return [];
}

const escapeHtml = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * The HTML for one block. `inline` renders Markdown in a text field. `still` drops the fragment
 * classes, so the page prints in its final state.
 */
export function renderMotionBlock({ lang, body }, { still, inline }) {
  const data = JSON.parse(body);
  // Reveal shows a fragment when its index is reached. Still pages keep every element visible.
  const step = (index, classes) => (still ? `class="${classes}"` : `class="${classes} fragment" data-fragment-index="${index}"`);
  if (lang === 'quiz') {
    // One click: reveal highlights the correct option and shows the reason. Options are visible from the start.
    const opts = data.options.map((text, i) => {
      if (i !== data.answer) return `<li class="opt">${inline(text)}</li>`;
      return still ? `<li class="opt answer-key">${inline(text)}</li>` : `<li class="opt fragment highlight-green" data-fragment-index="1">${inline(text)}</li>`;
    });
    return `<div class="motion quiz"><div class="question">${inline(data.question)}</div><ol class="opts">${opts.join('')}</ol><div ${step(1, 'why fade-in')}>${inline(data.why)}</div></div>`;
  }
  if (lang === 'steps') {
    return `<div class="motion steps">${data.map((s, i) => `<div ${step(i + 1, "step fade-in")}><h3>${escapeHtml(s.title)}</h3>${inline(s.body)}</div>`).join('')}</div>`;
  }
  return `<div class="motion story">${data.map((b, i) => `<div ${step(i + 1, 'beat fade-in')}><b class="who">${escapeHtml(b.who)}</b><span class="say">${inline(b.say)}</span></div>`).join('')}</div>`;
}

const LETTERS = ['A', 'B', 'C', 'D'];

/** One block as plain Markdown for the Materi handout: no JSON, no fragments, answer marked. */
export function motionMarkdown({ lang, body }) {
  const data = JSON.parse(body);
  if (lang === 'quiz') {
    const opts = data.options.map((text, i) => `- **${LETTERS[i]}.** ${text}${i === data.answer ? ' (jawaban)' : ''}`);
    return [data.question, '', ...opts, '', `**Mengapa:** ${data.why}`].join('\n');
  }
  if (lang === 'steps') return data.map((s, i) => `${i + 1}. **${s.title}.** ${s.body}`).join('\n');
  return data.map((b) => `**${b.who}:** ${b.say}`).join('\n\n');
}

/** Replaces every motion fence in a KONTEN text with its handout Markdown. Other text is unchanged. */
export function motionAsMarkdown(text) {
  return (text ?? '').replace(FENCE_RE, (_, lang, body) => motionMarkdown({ lang, body }));
}
