import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { InlineMarkdown, Markdown } from './Markdown.tsx';

function render(source: string): string {
  return renderToStaticMarkup(<Markdown source={source} />);
}

describe('Markdown', () => {
  it('turns blocks separated by a blank line into paragraphs', () => {
    expect(render('First.\n\nSecond.')).toBe('<p>First.</p><p>Second.</p>');
  });

  it('joins the lines of one paragraph with a space', () => {
    expect(render('One\ntwo')).toBe('<p>One two</p>');
  });

  it('renders bold and italic', () => {
    expect(render('a **noyau** and *drivers*')).toBe('<p>a <b>noyau</b> and <i>drivers</i></p>');
  });

  it('renders italic inside bold', () => {
    expect(render('**a *b* c**')).toBe('<p><b>a <i>b</i> c</b></p>');
  });

  it('renders bulleted lists', () => {
    expect(render('- one ;\n- **two**.')).toBe('<ul><li>one ;</li><li><b>two</b>.</li></ul>');
  });

  it('renders numbered lists', () => {
    expect(render('1. one\n2. two')).toBe('<ol><li>one</li><li>two</li></ol>');
  });

  it('keeps a paragraph followed by a list apart', () => {
    expect(render('Elle :\n\n- se divise')).toBe('<p>Elle :</p><ul><li>se divise</li></ul>');
  });

  it('never interprets HTML', () => {
    expect(render('<b>x</b>')).toBe('<p>&lt;b&gt;x&lt;/b&gt;</p>');
  });

  it('ignores leading and trailing blank lines', () => {
    expect(render('\n\nText.\n\n')).toBe('<p>Text.</p>');
  });
});

describe('InlineMarkdown', () => {
  it('renders without a paragraph', () => {
    expect(renderToStaticMarkup(<InlineMarkdown source="a **b**" />)).toBe('a <b>b</b>');
  });
});
