import { useRef, useState } from 'react';
import type { SceneProps } from '../../../course/types.ts';
import { useSceneBag } from '../../../animation/useSceneBag.ts';
import { reduceMotion } from '../../../animation/reducedMotion.ts';
import { DNA_COMPLEMENT, type DnaBase } from '../../../genetics/geneticCode.ts';
import { BASE_COLOR } from '../../shared/colors.ts';
import { randomBetween } from '../../shared/random.ts';

/*
 * Lesson 2, step 6: heat a short piece of DNA with a slider.
 * The hotter it is, the more the bases shake; above about 70 °C the hydrogen bonds
 * fade and the two strands drift apart. A simplified model: the thresholds in
 * holdFactor() are visual, not a melting curve.
 */

export type MeltLabels = {
  ariaLabel: string;
  covalentLegend: string;
  hydrogenLegend: string;
  temperatureLabel: string;
  temperatureValue: (celsius: number) => string;
  strandsHold: string;
  bondsLoosen: string;
  strandsSeparate: string;
};

const SEQUENCE = 'ATGGCTGGTGGC'.split('') as DnaBase[];
const START_TEMPERATURE = 37;

function pairX(index: number): number {
  return 40 + index * 44;
}

/* 1 = strands fully held together, 0 = fully separated. */
function holdFactor(celsius: number): number {
  return Math.max(0, Math.min(1, (92 - celsius) / 22));
}

export function MeltScene({ active, stepKey, labels }: SceneProps<object, MeltLabels>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const topStrandRef = useRef<SVGPathElement>(null);
  const bottomStrandRef = useRef<SVGPathElement>(null);
  const pairsRef = useRef<SVGGElement>(null);
  const temperatureRef = useRef(START_TEMPERATURE);
  const [temperature, setTemperature] = useState(START_TEMPERATURE);

  useSceneBag(rootRef, active, stepKey, (bag) => {
    const topStrand = topStrandRef.current!;
    const bottomStrand = bottomStrandRef.current!;
    const pairs = Array.from(pairsRef.current!.children);
    const jitter = pairs.map(() => ({ up: 0, down: 0 }));

    function draw(): void {
      const celsius = temperatureRef.current;
      const hold = holdFactor(celsius);
      const shake = reduceMotion ? 0 : (celsius - 15) / 30;
      const apart = (1 - hold) * 34;
      const top: string[] = [];
      const bottom: string[] = [];

      pairs.forEach((pair, index) => {
        jitter[index].up = jitter[index].up * 0.7 + randomBetween(-shake, shake);
        jitter[index].down = jitter[index].down * 0.7 + randomBetween(-shake, shake);
        const upShift = -apart + jitter[index].up;
        const downShift = apart + jitter[index].down;
        const [upperBase, hydrogenBonds, lowerBase] = Array.from(pair.children);

        upperBase.setAttribute('transform', `translate(0 ${upShift.toFixed(2)})`);
        lowerBase.setAttribute('transform', `translate(0 ${downShift.toFixed(2)})`);
        hydrogenBonds.setAttribute('opacity', hold.toFixed(2));

        const command = index === 0 ? 'M' : 'L';
        top.push(`${command}${pairX(index)},${(70 + upShift).toFixed(1)}`);
        bottom.push(`${command}${pairX(index)},${(160 + downShift).toFixed(1)}`);
      });

      topStrand.setAttribute('d', top.join(' '));
      bottomStrand.setAttribute('d', bottom.join(' '));
    }

    bag.tick(draw);
  });

  function handleTemperature(value: string): void {
    const celsius = Number(value);
    temperatureRef.current = celsius;
    setTemperature(celsius);
  }

  let message = labels.strandsSeparate;
  if (temperature < 70) {
    message = labels.strandsHold;
  } else if (temperature < 90) {
    message = labels.bondsLoosen;
  }

  return (
    <div ref={rootRef}>
      <svg viewBox="0 0 640 240" role="img" aria-label={labels.ariaLabel}>
        <path ref={topStrandRef} fill="none" stroke="var(--ink)" strokeWidth="4" />
        <path ref={bottomStrandRef} fill="none" stroke="var(--ink)" strokeWidth="4" />
        <g ref={pairsRef}>
          {SEQUENCE.map((base, index) => (
            <BasePair key={index} base={base} x={pairX(index)} />
          ))}
        </g>
        <g className="only-wide">
          <text className="lbl" x="560" y="74">
            {labels.covalentLegend}
          </text>
          <text className="lbl" x="560" y="119">
            {labels.hydrogenLegend}
          </text>
          <text className="lbl" x="560" y="164">
            {labels.covalentLegend}
          </text>
        </g>
      </svg>

      {/* Phones: the legend no longer fits at the right of the strands. */}
      <p className="only-phone phone-legend">
        <span style={{ color: 'var(--ink)' }}>━</span> {labels.covalentLegend} ·{' '}
        <span style={{ color: 'var(--mut)' }}>┆</span> {labels.hydrogenLegend}
      </p>

      <div className="ctl">
        <label htmlFor="melt-temperature" className="f">
          {labels.temperatureLabel} <b>{labels.temperatureValue(temperature)}</b>
        </label>
        <input
          type="range"
          id="melt-temperature"
          min="20"
          max="100"
          value={temperature}
          onChange={(event) => handleTemperature(event.target.value)}
          style={{ flex: '1 1 220px', accentColor: 'var(--acc)', height: 44 }}
        />
      </div>
      <div
        style={{ height: 10, borderRadius: 5, background: 'linear-gradient(90deg,var(--C),var(--acc))' }}
        aria-hidden="true"
      />
      <p className="msg" aria-live="polite">{message}</p>
    </div>
  );
}

/* One base pair: upper base, its hydrogen bonds (2 for A–T, 3 for G–C), lower base. */
function BasePair({ base, x }: { base: DnaBase; x: number }) {
  const partner = DNA_COMPLEMENT[base];
  const bondCount = base === 'G' || base === 'C' ? 3 : 2;

  const bonds = [];
  for (let k = 0; k < bondCount; k++) {
    const dx = (k - (bondCount - 1) / 2) * 6;
    bonds.push(
      <line
        key={k}
        x1={x + dx}
        y1="106"
        x2={x + dx}
        y2="124"
        stroke="var(--mut)"
        strokeWidth="2"
        strokeDasharray="2 2"
      />,
    );
  }

  return (
    <g>
      <g>
        <circle cx={x} cy="70" r="6" fill="var(--ink)" />
        <line x1={x} y1="76" x2={x} y2="104" stroke={BASE_COLOR[base]} strokeWidth="9" strokeLinecap="round" />
        <text className="lbl" x={x} y="54" textAnchor="middle">
          {base}
        </text>
      </g>
      <g>{bonds}</g>
      <g>
        <circle cx={x} cy="160" r="6" fill="var(--ink)" />
        <line x1={x} y1="126" x2={x} y2="154" stroke={BASE_COLOR[partner]} strokeWidth="9" strokeLinecap="round" />
        <text className="lbl" x={x} y="190" textAnchor="middle">
          {partner}
        </text>
      </g>
    </g>
  );
}
