import { getSource, type SourceId } from '../content/sources.ts';
import { pickText, type Locale } from '../i18n/locales.ts';
import { getUi } from '../i18n/ui.ts';

interface SourcesFooterProps {
  locale: Locale;
  sourceIds: SourceId[];
  note: string;
}

export function SourcesFooter({ locale, sourceIds, note }: SourcesFooterProps) {
  const ui = getUi(locale);

  return (
    <footer className="band">
      <div className="wrap">
        <h3>{ui.sourcesTitle}</h3>
        <ul>
          {sourceIds.map((id) => {
            const source = getSource(id);
            return (
              <li key={id}>
                <a href={source.url}>{pickText(source.label, locale)}</a>
              </li>
            );
          })}
        </ul>
        <p className="note">{note}</p>
      </div>
    </footer>
  );
}
