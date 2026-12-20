import type { ReactNode } from 'react';
import { parseBlocks, parseInline, type BlockNode, type InlineNode } from './parse.ts';

/* Renders lesson Markdown as React elements. See parse.ts for the supported subset. */
export function Markdown({ source }: { source: string }) {
  const blocks = parseBlocks(source);
  return <>{blocks.map(renderBlock)}</>;
}

/* Same, for one line of text without paragraphs (the "À toi de jouer" and "À retenir" boxes). */
export function InlineMarkdown({ source }: { source: string }) {
  const nodes = parseInline(source);
  return <>{nodes.map(renderInline)}</>;
}

function renderBlock(block: BlockNode, index: number): ReactNode {
  if (block.kind === 'paragraph') {
    return <p key={index}>{block.children.map(renderInline)}</p>;
  }

  const items = block.items.map((item, itemIndex) => (
    <li key={itemIndex}>{item.map(renderInline)}</li>
  ));

  if (block.ordered) {
    return <ol key={index}>{items}</ol>;
  }
  return <ul key={index}>{items}</ul>;
}

function renderInline(node: InlineNode, index: number): ReactNode {
  if (node.kind === 'text') {
    return node.text;
  }
  if (node.kind === 'bold') {
    return <b key={index}>{node.children.map(renderInline)}</b>;
  }
  return <i key={index}>{node.children.map(renderInline)}</i>;
}
