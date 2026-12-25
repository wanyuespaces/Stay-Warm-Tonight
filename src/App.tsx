import { useCallback, useEffect, useRef, useState } from 'react';
import { ambientEngine } from './audio/ambientEngine';
import { AboutPage } from './components/AboutPage';
import { AudioPage } from './components/AudioPage';
import { ContactPage } from './components/ContactPage';
import { Footer } from './components/Footer';
import { Header, type PageRoute, type ThemeMode } from './components/Header';
import { HomePage } from './components/HomePage';
import { SleepOverlay } from './components/SleepOverlay';
import {
  AUDIO_TRACKS,
  type AudioTrack,
  type BreathingPhase,
} from './data/tracks';

const PAGE_TITLES: Record<PageRoute, string> = {
  beranda: 'Stay Warm Tonight – Ruang Audio Tenang Setelah Mimpi Buruk',
  audio: 'Audio Tenang – Stay Warm Tonight',
  tentang: 'Tentang Kami – Stay Warm Tonight',
  hubungi: 'Hubungi Kami – Stay Warm Tonight',
};

const PAGE_NAMES: Record<PageRoute, string> = {
  beranda: 'Beranda',
  audio: 'Ruang Dengar Audio',
  tentang: 'Tentang Stay Warm Tonight',
  hubungi: 'Hubungi Kami',
};

function parseRouteFromHash(): PageRoute {
  const raw = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (raw === 'audio' || raw === 'pemutar-audio') return 'audio';
  if (raw === 'tentang') return 'tentang';
  if (raw === 'hubungi') return 'hubungi';
  return 'beranda';
}

function getInitialTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem('stay-warm-tonight-theme');
    if (saved === 'terang' || saved === 'malam') return saved;
  } catch {
    // Abaikan jika penyimpanan lokal tidak tersedia
  }
  return 'terang';
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageRoute>(parseRouteFromHash);
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [announcement, setAnnouncement] = useState('');

  const [currentTrack, setCurrentTrack] = useState<AudioTrack>(AUDIO_TRACKS[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLooping, setIsLooping] = useState<boolean>(
    AUDIO_TRACKS[0].defaultLoop
  );
  const [volume, setVolume] = useState(0.45);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [sleepTimerMinutes, setSleepTimerMinutes] = useState(0);
  const [sleepTimerRemainingSeconds, setSleepTimerRemainingSeconds] = useState<
    number | null
  >(null);
  const [sleepOverlayOpen, setSleepOverlayOpen] = useState(false);
  const [breathingPhase, setBreathingPhase] = useState<BreathingPhase>('');

  const playerHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const dimButtonRef = useRef<HTMLButtonElement | null>(null);
  const mainRef = useRef<HTMLElement | null>(null);
  const shouldFocusPlayerRef = useRef(false);

  const announce = useCallback((message: string) => {
    setAnnouncement('');
    window.requestAnimationFrame(() => {
      setAnnouncement(message);
    });
  }, []);

  // Sinkronkan tema ke elemen html & meta theme-color
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        theme === 'terang' ? '#F3EFE8' : '#12161F'
      );
    }
    try {
      window.localStorage.setItem('stay-warm-tonight-theme', theme);
    } catch {
      // Abaikan jika penyimpanan lokal dibatasi
    }
  }, [theme]);

  // Sinkronkan judul halaman & rute hash
  useEffect(() => {
    document.title = PAGE_TITLES[currentPage];
    if (currentPage === 'audio' && shouldFocusPlayerRef.current) {
      shouldFocusPlayerRef.current = false;
      window.setTimeout(() => {
        playerHeadingRef.current?.focus();
      }, 60);
    }
  }, [currentPage]);

  useEffect(() => {
    const handleHashChange = () => {
      const next = parseRouteFromHash();
      setCurrentPage(next);
      announce(`Halaman berpindah ke ${PAGE_NAMES[next]}.`);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [announce]);

  // Hubungkan pendengar fase napas 4-7-8 dan bersihkan mesin audio saat keluar
  useEffect(() => {
    ambientEngine.setPhaseListener(setBreathingPhase);
    return () => {
      ambientEngine.setPhaseListener(undefined);
      ambientEngine.dispose();
    };
  }, []);

  const stopPlayback = useCallback(
    (message = 'Audio dihentikan.', resetElapsed = true) => {
      ambientEngine.fadeOutAndStop(0.5);
      setIsPlaying(false);
      setBreathingPhase('');
      if (resetElapsed) {
        setElapsedSeconds(0);
      }
      announce(message);
    },
    [announce]
  );

  // Hitung waktu putar & batas durasi trek
  useEffect(() => {
    if (!isPlaying) return;
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => {
        const next = prev + 1;
        if (
          currentTrack.durationSeconds !== null &&
          next >= currentTrack.durationSeconds
        ) {
          if (isLooping) {
            announce(`Mengulang ${currentTrack.shortTitle}.`);
            return 0;
          }
          window.setTimeout(() => {
            stopPlayback(
              `${currentTrack.shortTitle} telah selesai diputar.`,
              true
            );
          }, 0);
          return currentTrack.durationSeconds;
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isPlaying, currentTrack, isLooping, stopPlayback, announce]);

  // Hitung mundur pengatur waktu tidur + fade out 10 detik terakhir
  useEffect(() => {
    if (sleepTimerRemainingSeconds === null) return;
    if (sleepTimerRemainingSeconds <= 0) {
      setSleepTimerMinutes(0);
      setSleepTimerRemainingSeconds(null);
      if (isPlaying) {
        stopPlayback(
          'Waktu tidur selesai. Audio telah dimatikan secara perlahan.',
          false
        );
      } else {
        announce('Waktu tidur selesai.');
      }
      return;
    }

    if (isPlaying && sleepTimerRemainingSeconds <= 10) {
      ambientEngine.applyTimerDuck(sleepTimerRemainingSeconds / 10);
    }

    const timer = window.setTimeout(() => {
      setSleepTimerRemainingSeconds((prev) =>
        prev === null ? null : Math.max(0, prev - 1)
      );
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [sleepTimerRemainingSeconds, isPlaying, stopPlayback, announce]);

  const navigateTo = useCallback(
    (page: PageRoute, focusPlayer = false) => {
      if (focusPlayer) {
        shouldFocusPlayerRef.current = true;
      }
      const nextHash = `#/${page}`;
      if (window.location.hash !== nextHash) {
        window.history.pushState(null, '', nextHash);
      }
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: 'auto' });
      announce(`Membuka halaman ${PAGE_NAMES[page]}.`);

      if (page === 'audio' && focusPlayer) {
        window.setTimeout(() => {
          playerHeadingRef.current?.focus();
        }, 60);
      } else {
        window.setTimeout(() => {
          mainRef.current?.focus();
        }, 40);
      }
    },
    [announce]
  );

  const handleToggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'terang' ? 'malam' : 'terang';
      announce(
        next === 'malam'
          ? 'Tema diubah ke Malam Lembut.'
          : 'Tema diubah ke Mode Terang.'
      );
      return next;
    });
  };

  const handleStartTrack = useCallback(
    async (track: AudioTrack) => {
      try {
        await ambientEngine.play(track.preset, volume);
        setIsPlaying(true);
        announce(`Memutar ${track.shortTitle}.`);
      } catch {
        setIsPlaying(false);
        announce(
          'Audio belum dapat diputar pada peramban ini. Silakan tekan Putar sekali lagi.'
        );
      }
    },
    [volume, announce]
  );

  const handleSelectTrack = useCallback(
    (track: AudioTrack, autoStart: boolean) => {
      const isSameTrack = track.id === currentTrack.id;

      if (isSameTrack) {
        if (isPlaying) {
          ambientEngine.fadeOutAndStop(0.45);
          setIsPlaying(false);
          setBreathingPhase('');
          announce(`Menjeda ${track.shortTitle}.`);
        } else if (autoStart) {
          void handleStartTrack(track);
        }
        return;
      }

      setCurrentTrack(track);
      setIsLooping(track.defaultLoop);
      setElapsedSeconds(0);
      setBreathingPhase('');

      if (autoStart) {
        void handleStartTrack(track);
      } else {
        ambientEngine.fadeOutAndStop(0.35);
        setIsPlaying(false);
        announce(`${track.shortTitle} dipilih. Tekan Putar untuk memulai.`);
      }
    },
    [currentTrack.id, isPlaying, handleStartTrack, announce]
  );

  const handleTogglePlay = () => {
    if (isPlaying) {
      ambientEngine.fadeOutAndStop(0.45);
      setIsPlaying(false);
      setBreathingPhase('');
      announce(`Menjeda ${currentTrack.shortTitle}.`);
    } else {
      void handleStartTrack(currentTrack);
    }
  };

  const handleToggleLoop = () => {
    setIsLooping((prev) => {
      const next = !prev;
      announce(
        next ? 'Mode ulangi diaktifkan.' : 'Mode ulangi dimatikan.'
      );
      return next;
    });
  };

  const handleVolumeChange = (nextVolume: number) => {
    const clamped = Math.min(1, Math.max(0, nextVolume));
    setVolume(clamped);
    ambientEngine.setVolume(clamped);
    announce(`Volume diatur ke ${Math.round(clamped * 100)} persen.`);
  };

  const handleSetSleepTimer = (minutes: number) => {
    setSleepTimerMinutes(minutes);
    if (minutes === 0) {
      setSleepTimerRemainingSeconds(null);
      if (isPlaying) {
        ambientEngine.setVolume(volume);
      }
      announce('Pengatur waktu tidur dimatikan.');
    } else {
      setSleepTimerRemainingSeconds(minutes * 60);
      if (isPlaying) {
        ambientEngine.setVolume(volume);
      }
      announce(`Pengatur waktu tidur diatur ${minutes} menit.`);
    }
  };

  const handleOpenSleepOverlay = () => {
    setSleepOverlayOpen(true);
    announce(
      'Layar diredupkan. Audio tetap berjalan. Ketuk layar atau tekan tombol Escape untuk kembali.'
    );
  };

  const handleWakeSleepOverlay = useCallback(() => {
    setSleepOverlayOpen(false);
    announce('Layar kembali tampil.');
    window.setTimeout(() => {
      dimButtonRef.current?.focus();
    }, 40);
  }, [announce]);

  return (
    <div
      className="flex min-h-screen flex-col"
      style={{ backgroundColor: 'var(--bg)', color: 'var(--text-primary)' }}
    >
      {/* Tautan Lewati untuk Pembaca Layar & Keyboard */}
      <a
        href="#pemutar-audio"
        className="skip-link"
        onClick={(e) => {
          e.preventDefault();
          navigateTo('audio', true);
        }}
      >
        Langsung ke pemutar audio
      </a>

      {/* Wilayah Pengumuman Status Aksesibel */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only-live"
      >
        {announcement}
      </div>

      <Header
        currentPage={currentPage}
        onNavigate={(page) => navigateTo(page, false)}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      <main
        ref={mainRef}
        id="konten-utama"
        tabIndex={-1}
        className="flex-1 focus:outline-none"
      >
        {currentPage === 'beranda' && (
          <HomePage
            onGoToAudio={() => navigateTo('audio', true)}
            onGoToAbout={() => navigateTo('tentang', false)}
          />
        )}

        {currentPage === 'audio' && (
          <AudioPage
            tracks={AUDIO_TRACKS}
            currentTrack={currentTrack}
            isPlaying={isPlaying}
            isLooping={isLooping}
            volume={volume}
            elapsedSeconds={elapsedSeconds}
            sleepTimerMinutes={sleepTimerMinutes}
            sleepTimerRemainingSeconds={sleepTimerRemainingSeconds}
            breathingPhase={breathingPhase}
            playerHeadingRef={playerHeadingRef}
            dimButtonRef={dimButtonRef}
            onSelectTrack={handleSelectTrack}
            onTogglePlay={handleTogglePlay}
            onStop={() => stopPlayback('Audio dihentikan.', true)}
            onToggleLoop={handleToggleLoop}
            onVolumeChange={handleVolumeChange}
            onSetSleepTimer={handleSetSleepTimer}
            onOpenSleepOverlay={handleOpenSleepOverlay}
          />
        )}

        {currentPage === 'tentang' && (
          <AboutPage onGoToAudio={() => navigateTo('audio', true)} />
        )}

        {currentPage === 'hubungi' && <ContactPage onAnnounce={announce} />}
      </main>

      <Footer onNavigate={(page) => navigateTo(page, false)} />

      <SleepOverlay
        isOpen={sleepOverlayOpen}
        onWake={handleWakeSleepOverlay}
        trackTitle={currentTrack.shortTitle}
        isPlaying={isPlaying}
        timerRemainingSeconds={sleepTimerRemainingSeconds}
      />
    </div>
  );
}
