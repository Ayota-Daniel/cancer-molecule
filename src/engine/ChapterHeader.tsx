import type { ChapterContent } from '../course/types.ts';

export function ChapterHeader({ content }: { content: ChapterContent }) {
  return (
    <header className="band top">
      <div className="wrap">
        <div className="brand">{content.brand}</div>
        <h1>{content.title}</h1>
        <p>{content.intro}</p>
      </div>
    </header>
  );
}
