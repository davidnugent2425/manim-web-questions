// A small, framework-agnostic markdown + LaTeX -> HTML renderer used by the shell to
// present question prose (prompts, explanations).
//
// It is intentionally focused on the shapes actual question content uses:
//   - markdown headings (`### …`) and blank-line-separated paragraphs,
//   - inline `$…$` and block `$$…$$` maths, rendered with KaTeX (fast, synchronous),
//   - **bold** / *italic*.
//
// There is deliberately NO raw-HTML passthrough: question prose is data, and a video
// explanation is a typed `question.ts` value the shell embeds itself (never an <iframe>
// inside content). Everything non-math here is HTML-escaped.
//
// It returns an HTML string and imports no UI framework, so any host (this Vue shell
// or another) can render the same `QuestionContent`. Math rendering lives here, not in
// the manim scenes' lazy MathJax, which stays separate.
import katex from 'katex';

const escapeHtml = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const renderTex = (tex: string, displayMode: boolean): string =>
  katex.renderToString(tex, {
    displayMode,
    throwOnError: false,
    output: 'html',
  });

// Render one inline run: `$…$`/`$$…$$` become KaTeX, `**…**`/`*…*` become <strong>/<em>,
// and everything else (including any stray `<...>`) is HTML-escaped.
const renderInline = (src: string): string => {
  const out: string[] = [];
  let i = 0;
  const n = src.length;
  while (i < n) {
    const c = src[i];
    if (c === '$') {
      const display = src[i + 1] === '$';
      const openLen = display ? 2 : 1;
      const needle = display ? '$$' : '$';
      const close = src.indexOf(needle, i + openLen);
      if (close === -1) {
        out.push(escapeHtml(c));
        i += 1;
        continue;
      }
      const tex = src.slice(i + openLen, close);
      out.push(renderTex(tex, display));
      i = close + openLen;
      continue;
    }
    if (src.startsWith('**', i)) {
      const j = src.indexOf('**', i + 2);
      if (j !== -1) {
        out.push(`<strong>${renderInline(src.slice(i + 2, j))}</strong>`);
        i = j + 2;
        continue;
      }
      out.push('**');
      i += 2;
      continue;
    }
    if (c === '*') {
      const j = src.indexOf('*', i + 1);
      if (j !== -1) {
        out.push(`<em>${renderInline(src.slice(i + 1, j))}</em>`);
        i = j + 1;
        continue;
      }
    }
    if ('$<*'.includes(c)) {
      out.push(escapeHtml(c));
      i += 1;
      continue;
    }
    let j = i;
    while (j < n && !'$<*'.includes(src[j])) j++;
    out.push(escapeHtml(src.slice(i, j)));
    i = j;
  }
  return out.join('');
};

/** Render markdown + LaTeX to an HTML fragment. */
export const renderMarkdown = (src: string): string => {
  const lines = src.split(/\r?\n/);
  const blocks: string[][] = [];
  let cur: string[] = [];
  const flush = (): void => {
    if (cur.length) {
      blocks.push(cur);
      cur = [];
    }
  };
  for (const line of lines) {
    if (line.trim() === '') flush();
    else cur.push(line);
  }
  flush();

  const out: string[] = [];
  for (const block of blocks) {
    const first = block[0];
    const heading = /^(#{1,6})\s+(.*)$/.exec(first);
    if (heading) {
      const level = heading[1].length;
      out.push(`<h${level}>${renderInline(heading[2])}</h${level}>`);
      continue;
    }
    if (first.startsWith('$$')) {
      const tex = block.join('\n').replace(/^\$\$/, '').replace(/\$\$$/, '');
      out.push(`<div class="math-block">${renderTex(tex, true)}</div>`);
      continue;
    }
    if (first.startsWith('- ')) {
      out.push(
        `<ul>${block
          .map((line) => `<li>${renderInline(line.startsWith('- ') ? line.slice(2) : line)}</li>`)
          .join('')}</ul>`,
      );
      continue;
    }
    if (/^\d+\.\s/.test(first)) {
      out.push(
        `<ol>${block.map((line) => `<li>${renderInline(line.replace(/^\d+\.\s/, ''))}</li>`).join('')}</ol>`,
      );
      continue;
    }
    out.push(`<p>${renderInline(block.join(' '))}</p>`);
  }
  return out.join('\n');
};
