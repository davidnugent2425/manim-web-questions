// Unit tests for the framework-agnostic markdown + LaTeX renderer (src/lib/md.ts).
//
// Seam: a pure function `src -> HTML string`. Every expectation below is an
// independent known-good literal (headings, paragraphs, escaping) or a stable semantic
// marker of KaTeX's output (the `class="katex"` element / `katex-display` container),
// NOT a re-derivation of the renderer's own output. We don't gold-mine the exact KaTeX
// DOM (brittle across katex versions); we assert it *did* render the maths (a katex
// element exists) and that the source TeX is not passed through verbatim/escaped.
import { describe, expect, it } from 'vitest';
import { renderMarkdown } from '../src/lib/md';

describe('renderMarkdown — block structure', () => {
  it('renders a markdown heading to the matching HTML heading', () => {
    expect(renderMarkdown('### Drag the vector into position')).toBe(
      '<h3>Drag the vector into position</h3>',
    );
  });

  it('renders blank-line-separated paragraphs', () => {
    expect(renderMarkdown('first paragraph\n\nsecond paragraph')).toBe(
      '<p>first paragraph</p>\n<p>second paragraph</p>',
    );
  });

  it('renders hyphen-prefixed blocks as unordered lists', () => {
    expect(renderMarkdown('- first\n- second')).toBe('<ul><li>first</li><li>second</li></ul>');
  });

  it('renders numbered blocks as ordered lists', () => {
    expect(renderMarkdown('1. first\n2. second')).toBe('<ol><li>first</li><li>second</li></ol>');
  });

  it('keeps three numbered steps in one ordered list', () => {
    const html = renderMarkdown('1. first\n2. second\n3. third');
    expect(html).toBe('<ol><li>first</li><li>second</li><li>third</li></ol>');
    expect(html.match(/<ol>/g)).toHaveLength(1);
  });

  it('keeps continuation lines intact inside an unordered list', () => {
    expect(renderMarkdown('- first\ncontinuation\n- second')).toBe(
      '<ul><li>first</li><li>continuation</li><li>second</li></ul>',
    );
  });

  it('renders inline maths inside list items', () => {
    const html = renderMarkdown('- The value is $x$');
    expect(html).toContain('<ul><li>The value is ');
    expect(html).toContain('class="katex"');
    expect(html).toContain('</li></ul>');
  });

  it('does not treat a paragraph starting with an asterisk as a list', () => {
    expect(renderMarkdown('*italic* prose')).toBe('<p><em>italic</em> prose</p>');
  });
});

describe('renderMarkdown — inline text', () => {
  it('HTML-escapes ampersands in plain prose', () => {
    expect(renderMarkdown('Tom & Jerry')).toBe('<p>Tom &amp; Jerry</p>');
  });

  it('renders bold as <strong>', () => {
    expect(renderMarkdown('a **bold** word')).toBe('<p>a <strong>bold</strong> word</p>');
  });

  it('renders italics as <em>', () => {
    expect(renderMarkdown('an *italic* word')).toBe('<p>an <em>italic</em> word</p>');
  });
});

describe('renderMarkdown — no raw-HTML passthrough', () => {
  it('escapes stray HTML (content carries no <iframe>; a video explanation is typed instead)', () => {
    expect(renderMarkdown('Watch <b>this</b> & more')).toBe(
      '<p>Watch &lt;b&gt;this&lt;/b&gt; &amp; more</p>',
    );
  });
});

describe('renderMarkdown — LaTeX via KaTeX', () => {
  it('renders inline \\vec, \\hat, and a {bmatrix} matrix into a katex element', () => {
    const tex = '$\\vec{a} = \\begin{bmatrix} 2 \\\\ 3 \\end{bmatrix}$';
    const html = renderMarkdown(`### If ${tex} and $\\vec{b}$, what is $\\vec{a}$?`);
    // The source TeX is consumed — it must not appear verbatim or escaped.
    expect(html).not.toContain('\\begin{bmatrix} 2');
    // KaTeX rendered: a katex element is present for the inline maths.
    expect(html).toContain('class="katex"');
  });

  it('renders a matrix option (MCQ answer) into a katex element', () => {
    const html = renderMarkdown('$\\begin{bmatrix} 6 \\\\ 2 \\end{bmatrix}$');
    expect(html).toContain('class="katex"');
    expect(html).not.toContain('$\\begin');
  });

  it('renders display-mode block maths into a katex-display container', () => {
    const html = renderMarkdown('$$\n\\vec{v}\n$$');
    expect(html).toContain('math-block');
    expect(html).toContain('katex-display');
  });
});
