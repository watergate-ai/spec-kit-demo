import { useState, type ComponentType, type ReactNode } from 'react';
import { Badge, badgeTones } from '../components/Badge';
import { Button, buttonVariants, type ButtonVariant } from '../components/Button';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { Input } from '../components/Input';
import { ProportionBar } from '../components/ProportionBar';
import { Select } from '../components/Select';
import { colorRoles, cssVar, textStyles, tokens, type ColorName } from '../design/tokens';
import { UsageRule } from './UsageRule';

type SectionProps = { id: string; heading: string; intro?: string; children: ReactNode };

function Section({ id, heading, intro, children }: SectionProps) {
  // DOM ids are prefixed so every in-page anchor keeps the URL hash starting with "#gallery",
  // which is what main.tsx matches to show the gallery after a reload.
  const domId = `gallery-${id}`;
  const headingId = `${domId}-heading`;
  return (
    <section id={domId} aria-labelledby={headingId} className="gallery-section">
      <h2 id={headingId} className="ds-text-heading">
        {heading}
      </h2>
      {intro ? <p className="gallery-intro">{intro}</p> : null}
      {children}
    </section>
  );
}

function State({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="gallery-state">
      <span className="gallery-state__label ds-text-small">{label}</span>
      {children}
    </div>
  );
}

/* ---------- Foundations ---------- */

export function ColourSection() {
  const names = Object.keys(tokens.color) as ColorName[];
  return (
    <Section id="colour" heading="Colour" intro="Light surfaces with a single restrained teal accent.">
      <div className="gallery-grid">
        {names.map((name) => (
          <div key={name} className="gallery-swatch ds-surface">
            <div
              className="gallery-swatch__chip"
              style={{ background: `var(${cssVar('color', name)})` }}
            />
            <div className="gallery-swatch__meta">
              <span className="ds-text-label">{name}</span>
              <span className="ds-text-small">{tokens.color[name]}</span>
              <span className="ds-text-small gallery-muted">{colorRoles[name]}</span>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

export function TypographySection() {
  return (
    <Section id="typography" heading="Typography" intro="System font stack; five text styles.">
      <div className="gallery-stack">
        {(Object.keys(textStyles) as (keyof typeof textStyles)[]).map((name) => {
          const style = textStyles[name];
          return (
            <div key={name} className="gallery-type-row">
              <p className={`ds-text-${name}`}>The quick brown fox jumps over the lazy dog</p>
              <p className="ds-text-small gallery-muted">
                {name} · {tokens.font[style.size]} · weight {tokens.font[style.weight]} · {style.use}
              </p>
            </div>
          );
        })}
      </div>
    </Section>
  );
}

export function SpacingSection() {
  const steps = Object.keys(tokens.space) as (keyof typeof tokens.space)[];
  return (
    <Section id="spacing" heading="Spacing" intro="One scale for padding, gaps and margins.">
      <div className="gallery-stack">
        {steps.map((step) => (
          <div key={step} className="gallery-space-row">
            <span
              className="gallery-space-block"
              style={{ width: `var(${cssVar('space', step)})` }}
            />
            <span className="ds-text-small">
              space-{step} · {tokens.space[step]}
            </span>
          </div>
        ))}
      </div>
    </Section>
  );
}

/* ---------- Components ---------- */

const buttonLabels: Record<ButtonVariant, string> = {
  primary: 'Save',
  secondary: 'Cancel',
  destructive: 'Delete',
};

const LONG_TEXT = 'Supercalifragilisticexpialidocious_budget_category_name_that_never_ends';

export function ButtonsSection() {
  const [count, setCount] = useState(0);
  return (
    <Section id="buttons" heading="Buttons">
      <UsageRule
        use="One clear action per control; use the primary variant once per view."
        avoid="Navigating to another place, or placing several primary buttons side by side."
      />
      <div className="gallery-grid">
        {buttonVariants.map((variant) => (
          <div key={variant} className="gallery-stack">
            <State label={`${variant} · default`}>
              <Button variant={variant} onClick={() => setCount((c) => c + 1)}>
                {buttonLabels[variant]}
              </Button>
            </State>
            <State label={`${variant} · disabled`}>
              <Button variant={variant} disabled>
                {buttonLabels[variant]}
              </Button>
            </State>
          </div>
        ))}
      </div>
      <p aria-live="polite" className="ds-text-small gallery-muted">
        Enabled buttons above were activated {count} {count === 1 ? 'time' : 'times'}.
      </p>
      <State label="Long label">
        <Button variant="secondary">{LONG_TEXT}</Button>
      </State>
    </Section>
  );
}

export function InputsSection() {
  return (
    <Section id="inputs" heading="Inputs">
      <UsageRule
        use="Collecting a single value with a visible label."
        avoid="Using placeholder text as the only label."
      />
      <div className="gallery-grid">
        <Input label="Display name" hint="Shown only on this device." defaultValue="" />
        <Input label="Display name (disabled)" defaultValue="Locked value" disabled />
        <Input
          label="Display name (error)"
          defaultValue="A"
          error="Enter a name with at least 2 characters."
        />
        <Input
          label="Long error message"
          defaultValue="x"
          error={`This value is not valid: ${LONG_TEXT}`}
        />
      </div>
    </Section>
  );
}

export function CardsSection() {
  return (
    <Section id="cards" heading="Cards">
      <UsageRule
        use="Grouping related content into one scannable block."
        avoid="Nesting cards inside cards."
      />
      <div className="gallery-grid">
        <Card heading="Card with heading">Short supporting content for the card.</Card>
        <Card>A card without a heading.</Card>
        <Card heading={LONG_TEXT}>Long headings wrap instead of overflowing.</Card>
      </div>
    </Section>
  );
}

export function BadgesSection() {
  return (
    <Section id="badges" heading="Badges">
      <UsageRule
        use="Short status labels of one or two words."
        avoid="Long sentences, or using a badge as a clickable control."
      />
      <div className="gallery-row">
        {badgeTones.map((tone) => (
          <Badge key={tone} tone={tone}>
            {tone}
          </Badge>
        ))}
        <Badge tone="warning">{LONG_TEXT}</Badge>
      </div>
    </Section>
  );
}

export function EmptyStatesSection() {
  return (
    <Section id="empty-states" heading="Empty states">
      <UsageRule
        use="An area has no content yet and the next step is clear."
        avoid="Hiding errors or loading states."
      />
      <div className="gallery-grid">
        <EmptyState
          title="Nothing here yet"
          description="Items you add will appear in this space."
          action={<Button>Add an item</Button>}
        />
        <EmptyState title="No results" description="Try a different filter." />
      </div>
    </Section>
  );
}

const selectOptions = [
  { value: 'a', label: 'Option A' },
  { value: 'b', label: 'Option B' },
];

export function SelectSection() {
  return (
    <Section id="select" heading="Select">
      <UsageRule
        use="Choosing one value from a short fixed list with a visible label."
        avoid="More than about 10 options, or yes/no choices."
      />
      <div className="gallery-grid">
        <Select label="Choice" options={selectOptions} hint="Pick one." />
        <Select label="Choice (disabled)" options={selectOptions} disabled />
        <Select label="Choice (error)" options={selectOptions} error="Pick a valid option." />
      </div>
    </Section>
  );
}

export function ProportionBarSection() {
  return (
    <Section id="proportion-bar" heading="Proportion bar">
      <UsageRule
        use="Showing a part of a whole next to its exact number."
        avoid="Using it as the only carrier of the value, or for progress over time."
      />
      <div className="gallery-grid">
        <ProportionBar label="Empty" valueText="0 (0%)" ratio={0} />
        <ProportionBar label="Middle" valueText="30 (60%)" ratio={0.6} />
        <ProportionBar label="Full" valueText="50 (100%)" ratio={1} />
        <ProportionBar label={LONG_TEXT} valueText="Long labels wrap" ratio={0.3} />
      </div>
    </Section>
  );
}

export const sections = [
  { id: 'colour', heading: 'Colour', Component: ColourSection },
  { id: 'typography', heading: 'Typography', Component: TypographySection },
  { id: 'spacing', heading: 'Spacing', Component: SpacingSection },
  { id: 'buttons', heading: 'Buttons', Component: ButtonsSection },
  { id: 'inputs', heading: 'Inputs', Component: InputsSection },
  { id: 'cards', heading: 'Cards', Component: CardsSection },
  { id: 'badges', heading: 'Badges', Component: BadgesSection },
  { id: 'empty-states', heading: 'Empty states', Component: EmptyStatesSection },
  { id: 'select', heading: 'Select', Component: SelectSection },
  { id: 'proportion-bar', heading: 'Proportion bar', Component: ProportionBarSection },
] as const satisfies readonly { id: string; heading: string; Component: ComponentType }[];
