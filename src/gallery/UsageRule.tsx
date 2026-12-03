export type UsageRuleProps = {
  use: string;
  avoid: string;
};

export function UsageRule({ use, avoid }: UsageRuleProps) {
  return (
    <dl className="gallery-rule ds-surface">
      <div>
        <dt className="ds-text-label">Use when</dt>
        <dd>{use}</dd>
      </div>
      <div>
        <dt className="ds-text-label">Avoid when</dt>
        <dd>{avoid}</dd>
      </div>
    </dl>
  );
}
