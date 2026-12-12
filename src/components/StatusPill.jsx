import { STATUS_TONE } from '../lib/data.js';

const ICON = { good: '✓', info: '➜', warn: '!', bad: '✕' };

export default function StatusPill({ status }) {
  const tone = STATUS_TONE[status] ?? 'info';
  return (
    <span className={`pill pill-${tone}`}>
      <span aria-hidden="true">{ICON[tone]}</span> {status}
    </span>
  );
}
