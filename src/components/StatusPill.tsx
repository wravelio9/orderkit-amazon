import { STATUS_TONE, type Tone } from '../lib/data';

const ICON: Record<Tone, string> = { good: '✓', info: '➜', warn: '!', bad: '✕' };

export default function StatusPill({ status }: { status: string }) {
  const tone = STATUS_TONE[status] ?? 'info';
  return (
    <span className={`pill pill-${tone}`}>
      <span aria-hidden="true">{ICON[tone]}</span> {status}
    </span>
  );
}
