import { useRef, useState } from 'react';
import type { SceneProps } from '../../../course/types.ts';
import { useSceneBag } from '../../../animation/useSceneBag.ts';

/* Lesson 3, step 6: four cards, one per family of molecules; the chosen one explains its link with cancer. */

interface FamilyLabels {
  name: string;
  units: string;
  role: string;
  cancerLink: string;
}

export type FamiliesLabels = {
  cancerLinkTitle: string;
  families: [FamilyLabels, FamilyLabels, FamilyLabels, FamilyLabels];
};

/* Card colours, in the order of the labels: carbohydrates, lipids, proteins, nucleic acids. */
const FAMILY_COLORS = ['var(--T)', 'var(--C)', 'var(--co)', 'var(--G)'];

/* Nucleic acids are shown first, as in the prototype. */
const FIRST_CHOICE = 3;

interface FamiliesControls {
  choose: (index: number) => void;
}

export function FamiliesScene({ active, stepKey, labels }: SceneProps<object, FamiliesLabels>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<FamiliesControls | null>(null);
  const [chosen, setChosen] = useState(FIRST_CHOICE);

  useSceneBag(rootRef, active, stepKey, (bag) => {
    function choose(index: number): void {
      setChosen(index);
      bag.fromTo(detailRef.current, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.35 });
    }

    controlsRef.current = { choose };
    bag.fromTo(
      cardsRef.current!.children,
      { scale: 0.8, opacity: 0 },
      { scale: 1, opacity: 1, stagger: 0.1, duration: 0.5, ease: 'back.out(2)' },
    );
    choose(FIRST_CHOICE);

    return () => {
      controlsRef.current = null;
    };
  });

  const family = labels.families[chosen];

  return (
    <div ref={rootRef}>
      <div ref={cardsRef} style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 10 }}>
        {labels.families.map((card, index) => {
          const isChosen = index === chosen;
          return (
            <button
              key={index}
              type="button"
              aria-pressed={isChosen}
              onClick={() => controlsRef.current?.choose(index)}
              style={{
                textAlign: 'left',
                padding: 14,
                borderRadius: 14,
                border: '2px solid',
                borderColor: isChosen ? 'var(--co)' : 'transparent',
                background: 'var(--pan2)',
                color: 'var(--ink)',
              }}
            >
              <span
                style={{
                  display: 'block',
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  background: FAMILY_COLORS[index],
                  marginBottom: 8,
                }}
              />
              <b className="f" style={{ fontSize: 19 }}>
                {card.name}
              </b>
              <span style={{ display: 'block', fontSize: 14, color: 'var(--mut)' }}>{card.units}</span>
            </button>
          );
        })}
      </div>

      <div ref={detailRef} style={{ marginTop: 12, padding: 14, borderRadius: 14, background: 'var(--pan2)' }}>
        <p style={{ margin: '0 0 6px' }}>
          <b>{family.name}</b> — {family.role}
        </p>
        <p style={{ margin: 0 }}>
          <b style={{ color: 'var(--acc)' }}>{labels.cancerLinkTitle}</b> {family.cancerLink}
        </p>
      </div>
    </div>
  );
}
