import { useEffect, useRef } from 'react';
import { formatSeconds } from '../data/tracks';

interface SleepOverlayProps {
  isOpen: boolean;
  onWake: () => void;
  trackTitle: string;
  isPlaying: boolean;
  timerRemainingSeconds: number | null;
}

export function SleepOverlay({
  isOpen,
  onWake,
  trackTitle,
  isPlaying,
  timerRemainingSeconds,
}: SleepOverlayProps) {
  const wakeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    // Pindahkan fokus ke tombol bangun layar agar pengguna pembaca layar langsung tahu cara kembali
    wakeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onWake();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onWake]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Layar diredupkan untuk istirahat"
      className="fixed inset-0 z-50 flex items-center justify-center p-6"
      style={{ backgroundColor: 'var(--sleep-overlay)' }}
    >
      <button
        ref={wakeButtonRef}
        type="button"
        onClick={onWake}
        aria-label="Bangunkan layar dan tampilkan kembali kontrol audio. Anda juga bisa menekan tombol Escape."
        className="flex h-full w-full cursor-pointer flex-col items-center justify-center gap-5 rounded-2xl border border-transparent px-6 py-12 text-center transition-colors focus-visible:border-[var(--border-strong)]"
        style={{
          backgroundColor: 'transparent',
          color: 'var(--sleep-text)',
        }}
      >
        <span className="max-w-md text-lg font-medium leading-relaxed">
          {isPlaying ? 'Audio tetap diputar dengan tenang' : 'Layar sedang diredupkan'}
        </span>
        <span className="max-w-md text-sm leading-relaxed opacity-85">
          {trackTitle}
          {timerRemainingSeconds !== null && timerRemainingSeconds > 0
            ? ` · Sisa timer ${formatSeconds(timerRemainingSeconds)}`
            : ''}
        </span>
        <span
          className="mt-4 inline-flex min-h-[52px] items-center justify-center rounded-xl border px-7 text-base font-medium"
          style={{
            borderColor: 'var(--sleep-border)',
            color: 'var(--sleep-text)',
          }}
        >
          Ketuk layar atau tekan Esc untuk kembali
        </span>
      </button>
    </div>
  );
}
