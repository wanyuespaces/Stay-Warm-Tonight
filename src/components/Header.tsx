import { useEffect, useRef, useState } from 'react';
import { Check, Menu, Moon, SunDim, X } from 'lucide-react';

export type PageRoute = 'beranda' | 'audio' | 'tentang' | 'hubungi';
export type ThemeMode = 'terang' | 'malam';

interface HeaderProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

const NAV_ITEMS: { id: PageRoute; label: string }[] = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'audio', label: 'Audio' },
  { id: 'tentang', label: 'Tentang' },
  { id: 'hubungi', label: 'Hubungi' },
];

export function Header({
  currentPage,
  onNavigate,
  theme,
  onToggleTheme,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  const handleLinkClick = (page: PageRoute) => {
    setMenuOpen(false);
    onNavigate(page);
  };

  const isDark = theme === 'malam';
  const nextThemeLabel = isDark
    ? 'Ubah ke tema Mode Terang'
    : 'Ubah ke tema Malam Lembut';
  const nextThemeShort = isDark ? 'Mode Terang' : 'Malam Lembut';

  return (
    <header
      className="sticky top-0 z-30 border-b backdrop-blur-md"
      style={{
        backgroundColor: 'var(--bg-header)',
        borderColor: 'var(--border)',
      }}
    >
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-2.5 sm:px-8 md:gap-8">
        {/* Zona 1: Nama merek satu baris */}
        <a
          href="#/beranda"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('beranda');
          }}
          className="inline-flex min-h-[48px] shrink-0 items-center whitespace-nowrap text-lg font-semibold tracking-tight transition-opacity hover:opacity-85"
          style={{ color: 'var(--text-primary)' }}
          aria-label="Stay Warm Tonight, kembali ke Beranda"
        >
          Stay Warm Tonight
        </a>

        {/* Zona 2: Navigasi desktop satu baris */}
        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-2 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <a
                key={item.id}
                href={`#/${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.id);
                }}
                aria-current={isActive ? 'page' : undefined}
                className="inline-flex min-h-[48px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-4 text-[0.95rem] transition-colors"
                style={{
                  color: isActive
                    ? 'var(--text-primary)'
                    : 'var(--text-secondary)',
                  fontWeight: isActive ? 700 : 500,
                  backgroundColor: isActive
                    ? 'var(--accent-soft)'
                    : 'transparent',
                  textDecoration: isActive ? 'underline' : 'none',
                  textUnderlineOffset: '7px',
                  textDecorationThickness: '2px',
                  textDecorationColor: isActive
                    ? 'var(--accent)'
                    : 'transparent',
                }}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zona 3: Tombol ganti tema + tombol menu seluler */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Tema saat ini ${
              isDark ? 'Malam Lembut' : 'Mode Terang'
            }. ${nextThemeLabel}.`}
            aria-pressed={isDark}
            className="inline-flex min-h-[48px] min-w-[48px] shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl border px-3.5 text-sm font-semibold transition-colors hover:opacity-90"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            {isDark ? (
              <SunDim className="h-5 w-5 shrink-0" aria-hidden="true" />
            ) : (
              <Moon className="h-5 w-5 shrink-0" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{nextThemeShort}</span>
          </button>

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="navigasi-seluler"
            aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="inline-flex min-h-[48px] min-w-[48px] shrink-0 cursor-pointer items-center justify-center rounded-xl border transition-colors md:hidden"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            {menuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Menu seluler ramah sentuh (>= 48px tinggi per tautan) */}
      {menuOpen && (
        <nav
          id="navigasi-seluler"
          aria-label="Navigasi seluler"
          className="border-t px-5 py-3 md:hidden"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border)',
          }}
        >
          <ul className="m-0 flex list-none flex-col gap-1 p-0">
            {NAV_ITEMS.map((item) => {
              const isActive = currentPage === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#/${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleLinkClick(item.id);
                    }}
                    aria-current={isActive ? 'page' : undefined}
                    className="flex min-h-[52px] items-center justify-between rounded-xl border px-4 text-base transition-colors"
                    style={{
                      backgroundColor: isActive
                        ? 'var(--accent-soft)'
                        : 'transparent',
                      borderColor: isActive ? 'var(--accent)' : 'transparent',
                      color: isActive
                        ? 'var(--text-primary)'
                        : 'var(--text-secondary)',
                      fontWeight: isActive ? 700 : 500,
                    }}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="inline-flex items-center gap-1 text-sm">
                        <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Halaman aktif</span>
                      </span>
                    )}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
