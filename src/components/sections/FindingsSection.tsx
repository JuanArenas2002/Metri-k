import React, { useState } from 'react';
import { FiCheck, FiAlertCircle, FiInfo } from 'react-icons/fi';

interface FindingsSectionProps {
  positive: string[];
  negative: string[];
  notes: string[];
}

type Tone = 'success' | 'danger' | 'neutral';

interface FindingGroupProps {
  tone: Tone;
  icon: React.ReactNode;
  title: string;
  countLabel: string;
  items: string[];
  open: boolean;
  onToggle: () => void;
}

const TONE_TOKENS: Record<Tone, { soft: string; fg: string; solid: string }> = {
  success: { soft: 'var(--color-success-soft)', fg: 'var(--color-success-fg)', solid: 'var(--color-success)' },
  danger: { soft: 'var(--color-danger-soft)', fg: 'var(--color-danger-fg)', solid: 'var(--color-danger)' },
  neutral: { soft: 'var(--color-bg-soft)', fg: 'var(--color-text)', solid: 'var(--color-text-muted)' },
};

const FindingGroup: React.FC<FindingGroupProps> = ({
  tone,
  icon,
  title,
  countLabel,
  items,
  open,
  onToggle,
}) => {
  const t = TONE_TOKENS[tone];
  return (
    <div className="w-full card overflow-hidden">
      <button type="button"
        onClick={onToggle}
        className="w-full px-5 py-4 flex items-center justify-between gap-3 transition-colors duration-fast"
        style={{ background: t.soft }}
        aria-expanded={open}
      >
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div
            className="w-8 h-8 rounded-md flex items-center justify-center text-white flex-shrink-0"
            style={{ background: t.solid }}
          >
            {icon}
          </div>
          <div className="text-left min-w-0">
            <h3 className="text-sm font-semibold" style={{ color: t.fg, fontFamily: 'var(--font-display)' }}>
              {title}
            </h3>
            <p className="text-2xs mt-0.5 opacity-80" style={{ color: t.fg }}>
              {countLabel}
            </p>
          </div>
        </div>
        <span
          className={`material-symbols-outlined flex-shrink-0 transition-transform duration-base ${open ? 'rotate-180' : ''}`}
          style={{ color: t.fg }}
        >
          expand_more
        </span>
      </button>

      {open && (
        <div className="px-5 py-4 space-y-3 bg-surface">
          {items.map((item) => (
            <div key={item} className="flex gap-3">
              <span className="flex-shrink-0 mt-0.5" style={{ color: t.solid }}>
                {icon}
              </span>
              <p className="text-sm text-text-soft leading-relaxed">{item}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const FindingsSection: React.FC<FindingsSectionProps> = ({ positive, negative, notes }) => {
  const [expanded, setExpanded] = useState({
    positive: positive.length <= 5,
    negative: negative.length <= 5,
    notes: true,
  });

  const toggle = (key: keyof typeof expanded) =>
    setExpanded((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <div className="w-full space-y-4">
      {positive.length > 0 && (
        <FindingGroup
          tone="success"
          icon={<FiCheck size={16} />}
          title="Aspectos Positivos"
          countLabel={`${positive.length} hallazgo${positive.length !== 1 ? 's' : ''}`}
          items={positive}
          open={expanded.positive}
          onToggle={() => toggle('positive')}
        />
      )}

      {negative.length > 0 && (
        <FindingGroup
          tone="danger"
          icon={<FiAlertCircle size={16} />}
          title="Aspectos a Mejorar"
          countLabel={`${negative.length} área${negative.length !== 1 ? 's' : ''}`}
          items={negative}
          open={expanded.negative}
          onToggle={() => toggle('negative')}
        />
      )}

      {notes.length > 0 && (
        <FindingGroup
          tone="neutral"
          icon={<FiInfo size={16} />}
          title="Notas Aclaratorias"
          countLabel={`${notes.length} nota${notes.length !== 1 ? 's' : ''}`}
          items={notes}
          open={expanded.notes}
          onToggle={() => toggle('notes')}
        />
      )}
    </div>
  );
};

export default FindingsSection;
