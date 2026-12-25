import type { PageRoute } from './Header';

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
}

const FOOTER_LINKS: { id: PageRoute; label: string }[] = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'audio', label: 'Audio' },
  { id: 'tentang', label: 'Tentang' },
  { id: 'hubungi', label: 'Hubungi' },
];

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer
      className="mt-12 border-t"
      style={{
        borderColor: 'var(--border)',
        color: 'var(--text-secondary)',
      }}
    >
      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div>
          <p
            className="text-base font-semibold"
            style={{ color: 'var(--text-primary)' }}
          >
            Stay Warm Tonight
          </p>
          <p className="mt-1 text-sm">
            Ruang audio gratis untuk menemani istirahat malam yang lebih tenang.
          </p>
        </div>

        <nav aria-label="Navigasi kaki halaman">
          <ul className="m-0 flex list-none flex-wrap gap-x-2 gap-y-1 p-0">
            {FOOTER_LINKS.map((link) => (
              <li key={link.id}>
                <a
                  href={`#/${link.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(link.id);
                  }}
                  className="inline-flex min-h-[48px] items-center px-2.5 text-sm font-medium transition-colors hover:underline"
                  style={{
                    color: 'var(--text-secondary)',
                    textUnderlineOffset: '6px',
                  }}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
