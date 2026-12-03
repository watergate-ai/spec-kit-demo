export type ProportionBarProps = {
  label: string;
  valueText: string;
  /** 0–1, clamped; drives bar width only. */
  ratio: number;
};

export function ProportionBar({ label, valueText, ratio }: ProportionBarProps) {
  const clamped = Number.isFinite(ratio) ? Math.min(1, Math.max(0, ratio)) : 0;
  return (
    <div className="ds-proportion">
      <div className="ds-proportion__text ds-text-small">
        <span className="ds-text-label">{label}</span>
        <span>{valueText}</span>
      </div>
      <div className="ds-proportion__track" aria-hidden="true">
        <div className="ds-proportion__fill" style={{ width: `${clamped * 100}%` }} />
      </div>
    </div>
  );
}
