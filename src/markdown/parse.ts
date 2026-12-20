/*
 * A deliberately small Markdown subset, enough for the lesson texts:
 * - blocks separated by a blank line;
 * - a block whose lines all start with "- " is a bulleted list;
 * - a block whose lines all start with "1. ", "2. "… is a numbered list;
 * - any other block is a paragraph (its lines are joined with a space);
 * - inline: **bold** and *italic*.
 * Anything else is plain text. No HTML is ever interpreted.
 */

export type InlineNode =
  | { kind: 'text'; text: string }
  | { kind: 'bold'; children: InlineNode[] }
  | { kind: 'italic'; children: InlineNode[] };

export type BlockNode =
  | { kind: 'paragraph'; children: InlineNode[] }
  | { kind: 'list'; ordered: boolean; items: InlineNode[][] };

const INLINE_PATTERN = /\*\*(.+?)\*\*|\*(.+?)\*/g;
const BULLET_PATTERN = /^- /;
const NUMBER_PATTERN = /^\d+\. /;

export function parseInline(text: string): InlineNode[] {
  const nodes: InlineNode[] = [];
  let cursor = 0;

  for (const match of text.matchAll(INLINE_PATTERN)) {
    const start = match.index;
    if (start > cursor) {
      nodes.push({ kind: 'text', text: text.slice(cursor, start) });
    }

    const boldText = match[1];
    const italicText = match[2];
    if (boldText !== undefined) {
      nodes.push({ kind: 'bold', children: parseInline(boldText) });
    } else if (italicText !== undefined) {
      nodes.push({ kind: 'italic', children: parseInline(italicText) });
    }

    cursor = start + match[0].length;
  }

  if (cursor < text.length) {
    nodes.push({ kind: 'text', text: text.slice(cursor) });
  }
  return nodes;
}

export function parseBlocks(source: string): BlockNode[] {
  const blocks: BlockNode[] = [];
  const chunks = source.split(/\n\s*\n/);

  for (const chunk of chunks) {
    const lines = chunk
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    if (lines.length === 0) {
      continue;
    }
    blocks.push(parseBlock(lines));
  }
  return blocks;
}

function parseBlock(lines: string[]): BlockNode {
  if (lines.every((line) => BULLET_PATTERN.test(line))) {
    return {
      kind: 'list',
      ordered: false,
      items: lines.map((line) => parseInline(line.replace(BULLET_PATTERN, ''))),
    };
  }

  if (lines.every((line) => NUMBER_PATTERN.test(line))) {
    return {
      kind: 'list',
      ordered: true,
      items: lines.map((line) => parseInline(line.replace(NUMBER_PATTERN, ''))),
    };
  }

  return { kind: 'paragraph', children: parseInline(lines.join(' ')) };
}
