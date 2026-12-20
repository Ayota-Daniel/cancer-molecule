import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import type { StepContent } from '../course/types.ts';
import { getSource, type SourceId } from '../content/sources.ts';
import { pickText, type Locale } from '../i18n/locales.ts';
import { getUi } from '../i18n/ui.ts';
import { reduceMotion } from '../animation/reducedMotion.ts';
import { InlineMarkdown, Markdown } from '../markdown/Markdown.tsx';

interface StepTextProps {
  locale: Locale;
  stepIndex: number;
  content: StepContent;
  sourceIds: SourceId[];
}

/*
 * Title, body, "À toi de jouer", "À retenir" and sources of one step.
 * On every step change the blocks slide in: from the right when moving forward,
 * from the left when moving back (prototype values).
 */
export function StepText({ locale, stepIndex, content, sourceIds }: StepTextProps) {
  const ui = getUi(locale);
  const containerRef = useRef<HTMLDivElement>(null);
  const previousStepIndexRef = useRef(-1);

  useLayoutEffect(() => {
    const forward = stepIndex >= previousStepIndexRef.current;
    previousStepIndexRef.current = stepIndex;

    const container = containerRef.current;
    if (reduceMotion || container === null) {
      return undefined;
    }

    const tween = gsap.fromTo(
      container.children,
      { opacity: 0, x: forward ? 24 : -24 },
      { opacity: 1, x: 0, duration: 0.45, stagger: 0.06, ease: 'power2.out' },
    );
    return () => {
      tween.kill();
    };
  }, [stepIndex]);

  return (
    <div ref={containerRef}>
      <h3 className="step-title">{content.title}</h3>

      <div className="step-body">
        <Markdown source={content.body} />
      </div>

      {content.tryIt !== undefined && (
        <div className="try">
          <b className="box-title">{ui.tryItTitle}</b>
          <InlineMarkdown source={content.tryIt} />
        </div>
      )}

      {content.keep !== undefined && (
        <div className="keep">
          <b className="box-title">{ui.keepTitle}</b>
          <InlineMarkdown source={content.keep} />
        </div>
      )}

      {sourceIds.length > 0 && (
        <p className="step-sources">
          {ui.stepSourcesLabel}{' '}
          {sourceIds.map((id, index) => {
            const source = getSource(id);
            return (
              <span key={id}>
                {index > 0 && ' · '}
                <a href={source.url} target="_blank" rel="noreferrer">
                  {pickText(source.label, locale)}
                </a>
              </span>
            );
          })}
        </p>
      )}
    </div>
  );
}
