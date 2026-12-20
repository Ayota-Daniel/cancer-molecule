/* The row of three key figures under some scenes (value in large type, label below). */

export interface Figure {
  value: string;
  label: string;
}

export function Figures({ figures }: { figures: Figure[] }) {
  return (
    <div className="figs">
      {figures.map((figure) => (
        <div key={figure.label}>
          <b>{figure.value}</b>
          <span>{figure.label}</span>
        </div>
      ))}
    </div>
  );
}
