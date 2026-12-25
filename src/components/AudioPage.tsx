import type { CSSProperties, RefObject } from 'react';
import {
  Check,
  ChevronDown,
  Circle,
  MoonStar,
  Pause,
  Play,
  Repeat,
  Square,
  Timer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  type AudioTrack,
  type BreathingPhase,
  SLEEP_TIMER_OPTIONS,
  formatSeconds,
} from '../data/tracks';

interface AudioPageProps {
  tracks: AudioTrack[];
  currentTrack: AudioTrack;
  isPlaying: boolean;
  isLooping: boolean;
  volume: number;
  elapsedSeconds: number;
  sleepTimerMinutes: number;
  sleepTimerRemainingSeconds: number | null;
  breathingPhase: BreathingPhase;
  playerHeadingRef: RefObject<HTMLHeadingElement | null>;
  dimButtonRef: RefObject<HTMLButtonElement | null>;
  onSelectTrack: (track: AudioTrack, autoStart: boolean) => void;
  onTogglePlay: () => void;
  onStop: () => void;
  onToggleLoop: () => void;
  onVolumeChange: (value: number) => void;
  onSetSleepTimer: (minutes: number) => void;
  onOpenSleepOverlay: () => void;
}

export function AudioPage({
  tracks,
  currentTrack,
  isPlaying,
  isLooping,
  volume,
  elapsedSeconds,
  sleepTimerMinutes,
  sleepTimerRemainingSeconds,
  breathingPhase,
  playerHeadingRef,
  dimButtonRef,
  onSelectTrack,
  onTogglePlay,
  onStop,
  onToggleLoop,
  onVolumeChange,
  onSetSleepTimer,
  onOpenSleepOverlay,
}: AudioPageProps) {
  const volumePercent = Math.round(volume * 100);
  const progressPercent =
    currentTrack.durationSeconds && currentTrack.durationSeconds > 0
      ? Math.min(100, (elapsedSeconds / currentTrack.durationSeconds) * 100)
      : 0;
  const isPausedMidTrack = !isPlaying && elapsedSeconds > 0;

  return (
    <div className="mx-auto max-w-4xl px-5 py-10 sm:px-8 sm:py-14">
      <div className="pb-8">
        <h1
          className="text-[clamp(2rem,4vw,2.75rem)] font-semibold tracking-tight"
          style={{ color: 'var(--text-primary)' }}
        >
          Ruang Dengar Audio
        </h1>
        <p
          className="mt-3 max-w-2xl text-base leading-[1.7] sm:text-lg"
          style={{ color: 'var(--text-secondary)' }}
        >
          Pilih suara yang paling menenangkan bagi Anda. Semua audio dibuat
          langsung di peramban ini secara lembut—tidak ada yang berputar
          otomatis sebelum Anda menekan tombol Putar.
        </p>
      </div>

      {/* Pemutar Audio Utama */}
      <section
        id="pemutar-audio"
        aria-labelledby="judul-pemutar"
        className="theme-surface rounded-2xl p-6 sm:p-8"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1">
            {/* Status selalu disertai ikon dan teks label (inklusif buta warna) */}
            <p
              className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              <span
                className="inline-flex items-center gap-1.5"
                style={{
                  color: isPlaying
                    ? 'var(--accent)'
                    : isPausedMidTrack
                      ? 'var(--accent-warm-text)'
                      : 'var(--text-secondary)',
                }}
              >
                {isPlaying ? (
                  <Play className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : isPausedMidTrack ? (
                  <Pause className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <Circle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                )}
                <span>
                  {isPlaying
                    ? 'Status: Sedang diputar'
                    : isPausedMidTrack
                      ? 'Status: Dijeda'
                      : 'Status: Siap diputar'}
                </span>
              </span>
              <span
                aria-hidden="true"
                style={{ color: 'var(--text-secondary)' }}
              >
                ·
              </span>
              <span
                className="font-medium"
                style={{ color: 'var(--text-secondary)' }}
              >
                {currentTrack.category}
              </span>
              <span
                aria-hidden="true"
                style={{ color: 'var(--text-secondary)' }}
              >
                ·
              </span>
              <span
                className="font-medium"
                style={{ color: 'var(--text-secondary)' }}
              >
                {currentTrack.durationLabel}
              </span>
            </p>
            <h2
              id="judul-pemutar"
              ref={playerHeadingRef}
              tabIndex={-1}
              className="mt-2 text-2xl font-semibold sm:text-[1.65rem]"
              style={{ color: 'var(--text-primary)' }}
            >
              {currentTrack.title}
            </h2>
          </div>

          <div
            className="mt-1 shrink-0 text-sm font-semibold tabular-nums sm:mt-0 sm:text-right"
            style={{ color: 'var(--text-secondary)' }}
            aria-label={
              currentTrack.durationSeconds
                ? `Waktu putar ${formatSeconds(elapsedSeconds)} dari ${formatSeconds(
                    currentTrack.durationSeconds
                  )}`
                : `Waktu putar ${formatSeconds(elapsedSeconds)}, durasi berkelanjutan`
            }
          >
            {formatSeconds(elapsedSeconds)}
            {currentTrack.durationSeconds
              ? ` / ${formatSeconds(currentTrack.durationSeconds)}`
              : ' / Berkelanjutan'}
          </div>
        </div>

        <p
          className="mt-3 max-w-2xl text-base leading-relaxed"
          style={{ color: 'var(--text-secondary)' }}
        >
          {currentTrack.summary}
        </p>

        {/* Penunjuk fase napas tenang khusus trek 4-7-8 (tanpa animasi berkedip) */}
        {currentTrack.preset === 'breathing-478' &&
          isPlaying &&
          breathingPhase && (
            <div
              className="theme-inset mt-5 rounded-xl border px-5 py-4"
              style={{ borderColor: 'var(--accent-sage)' }}
              aria-live="polite"
              aria-atomic="true"
            >
              <p
                className="text-sm font-medium"
                style={{ color: 'var(--text-secondary)' }}
              >
                Irama napas saat ini
              </p>
              <p
                className="mt-1 text-lg font-semibold"
                style={{ color: 'var(--accent-sage)' }}
              >
                {breathingPhase}
              </p>
            </div>
          )}

        {/* Bilah progres halus */}
        {currentTrack.durationSeconds && (
          <div
            className="mt-6"
            role="progressbar"
            aria-label="Progres audio"
            aria-valuemin={0}
            aria-valuemax={currentTrack.durationSeconds}
            aria-valuenow={Math.min(
              currentTrack.durationSeconds,
              Math.floor(elapsedSeconds)
            )}
          >
            <div
              className="h-2.5 w-full overflow-hidden rounded-full border"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderColor: 'var(--border)',
              }}
            >
              <div
                className="h-full rounded-full transition-[width] duration-300 ease-linear"
                style={{
                  width: `${progressPercent}%`,
                  backgroundColor: 'var(--accent)',
                }}
              />
            </div>
          </div>
        )}

        {/* Tombol Kontrol Utama (>= 48x48px) */}
        <div
          className="mt-7 flex flex-wrap items-center gap-3"
          role="group"
          aria-label="Kontrol pemutar audio"
        >
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={
              isPlaying
                ? `Jeda ${currentTrack.title}`
                : `Putar ${currentTrack.title}`
            }
            aria-pressed={isPlaying}
            className="btn-primary inline-flex min-h-[54px] min-w-[148px] cursor-pointer items-center justify-center gap-2.5 rounded-xl px-6 text-base font-semibold transition-colors"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-text)',
            }}
          >
            {isPlaying ? (
              <>
                <Pause className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>Jeda</span>
              </>
            ) : (
              <>
                <Play className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>Putar</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onStop}
            aria-label="Hentikan audio dan kembali ke awal"
            disabled={!isPlaying && elapsedSeconds === 0}
            className="inline-flex min-h-[54px] min-w-[132px] cursor-pointer items-center justify-center gap-2.5 rounded-xl px-5 text-base font-semibold transition-opacity disabled:cursor-not-allowed disabled:opacity-45"
            style={{
              backgroundColor: 'var(--secondary-btn)',
              color: 'var(--secondary-btn-text)',
            }}
          >
            <Square className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Hentikan</span>
          </button>

          <button
            type="button"
            onClick={onToggleLoop}
            aria-pressed={isLooping}
            aria-label={
              isLooping
                ? 'Mode ulangi aktif. Tekan untuk mematikan pengulangan.'
                : 'Mode ulangi tidak aktif. Tekan untuk mengulang audio terus-menerus.'
            }
            className="inline-flex min-h-[54px] cursor-pointer items-center justify-center gap-2 rounded-xl border px-5 text-base font-medium transition-colors"
            style={{
              backgroundColor: isLooping
                ? 'var(--accent-soft)'
                : 'var(--bg-subtle)',
              borderWidth: isLooping ? '2px' : '1px',
              borderColor: isLooping
                ? 'var(--accent)'
                : 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            {isLooping ? (
              <Check className="h-5 w-5 shrink-0" aria-hidden="true" />
            ) : (
              <Repeat className="h-5 w-5 shrink-0" aria-hidden="true" />
            )}
            <span>Ulangi: {isLooping ? 'Aktif' : 'Mati'}</span>
          </button>
        </div>

        {/* Pengatur Volume */}
        <div
          className="mt-7 border-t pt-6"
          style={{ borderColor: 'var(--border)' }}
        >
          <div className="flex items-center justify-between gap-4">
            <label
              htmlFor="volume-audio"
              className="inline-flex items-center gap-2.5 text-base font-medium"
              style={{ color: 'var(--text-primary)' }}
            >
              {volumePercent === 0 ? (
                <VolumeX className="h-5 w-5 shrink-0" aria-hidden="true" />
              ) : (
                <Volume2 className="h-5 w-5 shrink-0" aria-hidden="true" />
              )}
              <span>Volume audio</span>
            </label>
            <span
              className="text-base font-semibold tabular-nums"
              style={{ color: 'var(--text-secondary)' }}
            >
              {volumePercent}%
            </span>
          </div>

          <input
            id="volume-audio"
            type="range"
            min={0}
            max={100}
            step={5}
            value={volumePercent}
            onChange={(e) => onVolumeChange(Number(e.target.value) / 100)}
            aria-label="Atur volume audio"
            aria-valuetext={`${volumePercent} persen`}
            className="volume-slider mt-1"
            style={{ '--slider-fill': `${volumePercent}%` } as CSSProperties}
          />
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Gunakan tombol panah kiri atau kanan pada keyboard untuk mengatur
            kekerasan suara perlahan.
          </p>
        </div>

        {/* Pengatur Waktu Tidur */}
        <fieldset
          className="mt-6 border-t pt-6"
          style={{ borderColor: 'var(--border)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <legend
              className="inline-flex items-center gap-2.5 text-base font-medium"
              style={{ color: 'var(--text-primary)' }}
            >
              <Timer className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>Pengatur waktu tidur</span>
            </legend>
            {sleepTimerRemainingSeconds !== null &&
              sleepTimerRemainingSeconds > 0 && (
                <span
                  className="inline-flex items-center gap-1.5 text-sm font-semibold tabular-nums"
                  style={{ color: 'var(--accent-warm-text)' }}
                >
                  <Timer className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    Aktif · berhenti dalam{' '}
                    {formatSeconds(sleepTimerRemainingSeconds)}
                  </span>
                </span>
              )}
          </div>

          <p
            className="mt-1.5 text-sm"
            style={{ color: 'var(--text-secondary)' }}
          >
            Audio akan mengecil perlahan lalu berhenti sendiri saat waktu habis.
          </p>

          <div className="mt-4 flex flex-wrap gap-2.5">
            {SLEEP_TIMER_OPTIONS.map((option) => {
              const isSelected = sleepTimerMinutes === option.minutes;
              return (
                <button
                  key={option.minutes}
                  type="button"
                  onClick={() => onSetSleepTimer(option.minutes)}
                  aria-pressed={isSelected}
                  aria-label={
                    option.minutes === 0
                      ? 'Matikan pengatur waktu tidur'
                      : `Atur pengatur waktu tidur ${option.label}`
                  }
                  className="inline-flex min-h-[48px] min-w-[96px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-4 text-sm whitespace-nowrap transition-colors"
                  style={{
                    backgroundColor: isSelected
                      ? 'var(--accent-soft)'
                      : 'var(--bg-subtle)',
                    borderWidth: isSelected ? '2px' : '1px',
                    borderColor: isSelected
                      ? 'var(--accent)'
                      : 'var(--border-strong)',
                    color: 'var(--text-primary)',
                    fontWeight: isSelected ? 700 : 500,
                  }}
                >
                  {isSelected && (
                    <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{option.label}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Tombol Redupkan / Matikan Layar */}
        <div
          className="mt-7 border-t pt-6"
          style={{ borderColor: 'var(--border)' }}
        >
          <button
            ref={dimButtonRef}
            type="button"
            onClick={onOpenSleepOverlay}
            aria-label="Redupkan atau matikan layar sementara audio tetap diputar"
            className="inline-flex min-h-[54px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border px-6 text-base font-medium transition-colors sm:w-auto"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            <MoonStar className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>Redupkan / Matikan Layar</span>
          </button>
          <p
            className="mt-2.5 text-sm"
            style={{ color: 'var(--text-secondary)' }}
          >
            Menggelapkan layar agar mata bisa beristirahat penuh saat audio
            berjalan. Ketuk layar sekali atau tekan Esc kapan saja untuk kembali.
          </p>
        </div>
      </section>

      {/* Daftar Pilihan Audio */}
      <section aria-labelledby="judul-daftar-audio" className="mt-14 sm:mt-16">
        <h2
          id="judul-daftar-audio"
          className="text-2xl font-semibold sm:text-[1.75rem]"
          style={{ color: 'var(--text-primary)' }}
        >
          Daftar Audio Tenang
        </h2>
        <p
          className="mt-2 max-w-2xl text-base leading-relaxed"
          style={{ color: 'var(--text-secondary)' }}
        >
          Baca ringkasan dan transkrip singkat di bawah setiap trek sebelum
          memutarnya.
        </p>

        <div
          className="mt-8 divide-y border-y"
          style={{ borderColor: 'var(--border)' }}
        >
          {tracks.map((track) => {
            const isCurrent = track.id === currentTrack.id;
            const isThisPlaying = isCurrent && isPlaying;
            const isThisPaused = isCurrent && !isPlaying && elapsedSeconds > 0;

            return (
              <article
                key={track.id}
                className="py-7"
                style={{ borderColor: 'var(--border)' }}
                aria-labelledby={`trek-judul-${track.id}`}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
                  <div className="min-w-0 flex-1">
                    <p
                      className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      <span>{track.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{track.durationLabel}</span>
                      {isCurrent && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span
                            className="inline-flex items-center gap-1 font-semibold"
                            style={{
                              color: isThisPlaying
                                ? 'var(--accent)'
                                : isThisPaused
                                  ? 'var(--accent-warm-text)'
                                  : 'var(--accent-sage)',
                            }}
                          >
                            {isThisPlaying ? (
                              <Play
                                className="h-3.5 w-3.5 shrink-0"
                                aria-hidden="true"
                              />
                            ) : isThisPaused ? (
                              <Pause
                                className="h-3.5 w-3.5 shrink-0"
                                aria-hidden="true"
                              />
                            ) : (
                              <Check
                                className="h-3.5 w-3.5 shrink-0"
                                aria-hidden="true"
                              />
                            )}
                            <span>
                              {isThisPlaying
                                ? 'Sedang diputar'
                                : isThisPaused
                                  ? 'Dijeda'
                                  : 'Terpilih'}
                            </span>
                          </span>
                        </>
                      )}
                    </p>
                    <h3
                      id={`trek-judul-${track.id}`}
                      className="mt-1.5 text-xl font-semibold"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {track.title}
                    </h3>
                    <p
                      className="mt-2 max-w-2xl text-base leading-[1.7]"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {track.summary}
                    </p>
                  </div>

                  <div className="shrink-0 sm:pt-2">
                    <button
                      type="button"
                      onClick={() => onSelectTrack(track, true)}
                      aria-label={
                        isThisPlaying
                          ? `Jeda ${track.title}`
                          : `Putar ${track.title}`
                      }
                      aria-pressed={isThisPlaying}
                      className={`${
                        isThisPlaying ? 'btn-primary ' : ''
                      }inline-flex min-h-[50px] min-w-[140px] cursor-pointer items-center justify-center gap-2 rounded-xl border px-5 text-base font-semibold transition-colors`}
                      style={{
                        backgroundColor: isThisPlaying
                          ? 'var(--accent)'
                          : 'var(--bg-subtle)',
                        borderColor: isThisPlaying
                          ? 'var(--accent)'
                          : 'var(--border-strong)',
                        color: isThisPlaying
                          ? 'var(--accent-text)'
                          : 'var(--text-primary)',
                      }}
                    >
                      {isThisPlaying ? (
                        <>
                          <Pause
                            className="h-4 w-4 shrink-0"
                            aria-hidden="true"
                          />
                          <span>Jeda</span>
                        </>
                      ) : (
                        <>
                          <Play
                            className="h-4 w-4 shrink-0"
                            aria-hidden="true"
                          />
                          <span>Putar</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Ringkasan & Transkrip singkat dalam elemen <details> semantik */}
                <details className="group mt-5">
                  <summary
                    className="inline-flex min-h-[48px] cursor-pointer list-none items-center gap-2 rounded-lg pr-3 text-base font-semibold transition-opacity hover:opacity-85"
                    style={{ color: 'var(--accent)' }}
                  >
                    <ChevronDown
                      className="h-5 w-5 shrink-0 transition-transform duration-150 group-open:rotate-180"
                      aria-hidden="true"
                    />
                    <span>Lihat ringkasan &amp; transkrip singkat</span>
                  </summary>

                  <div
                    className="theme-inset mt-3 rounded-xl p-5 sm:p-6"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    <p
                      className="text-sm font-semibold"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      Karakter suara
                    </p>
                    <p className="mt-1.5 text-base leading-[1.7]">
                      {track.soundDescription}
                    </p>

                    <p
                      className="mt-5 text-sm font-semibold"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      Transkrip &amp; panduan singkat
                    </p>
                    <div className="mt-2 space-y-3 text-base leading-[1.75]">
                      {track.transcript.map((paragraph, index) => (
                        <p key={index} className="m-0">
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  </div>
                </details>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
