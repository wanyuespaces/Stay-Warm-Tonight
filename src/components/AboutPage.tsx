interface AboutPageProps {
  onGoToAudio: () => void;
}

const CORE_VALUES = [
  {
    title: 'Gratis selamanya',
    description:
      'Tidak ada biaya langganan, tidak ada iklan yang muncul tiba-tiba, dan tidak perlu membuat akun untuk mulai mendengarkan.',
  },
  {
    title: 'Tanpa distraksi visual',
    description:
      'Hanya ada teks yang jernih dan kontrol yang Anda perlukan. Tanpa animasi berkedip, tanpa notifikasi, dan tanpa tampilan yang ramai.',
  },
  {
    title: 'Ramah mata siang dan malam',
    description:
      'Menggunakan mode terang hangat tanpa putih menyilaukan maupun hitam pekat, inklusif untuk buta warna, serta dilengkapi tombol pindah ke tema Malam Lembut dan fitur redupkan layar.',
  },
  {
    title: 'Inklusif untuk teman-teman disabilitas netra',
    description:
      'Dibangun dengan struktur HTML semantik, label tombol yang jelas dalam Bahasa Indonesia, pengumuman status otomatis, navigasi penuh lewat keyboard, dan transkrip singkat di setiap audio.',
  },
];

export function AboutPage({ onGoToAudio }: AboutPageProps) {
  return (
    <div className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
      <h1
        className="text-[clamp(2rem,4vw,2.75rem)] font-semibold tracking-tight"
        style={{ color: 'var(--text-primary)' }}
      >
        Tentang Stay Warm Tonight
      </h1>

      <section aria-labelledby="judul-cerita" className="mt-8 space-y-5">
        <h2
          id="judul-cerita"
          className="text-2xl font-semibold"
          style={{ color: 'var(--text-primary)' }}
        >
          Mengapa ruang ini dibuat
        </h2>
        <p
          className="text-base leading-[1.8] sm:text-lg"
          style={{ color: 'var(--text-secondary)' }}
        >
          Saat terbangun di tengah malam karena mimpi buruk, reaksi pertama
          banyak orang adalah meraih ponsel. Sayangnya, layar yang terlalu
          terang, iklan yang berisik, atau aplikasi yang rumit justru membuat
          jantung makin berdebar dan mata semakin sulit terpejam kembali.
        </p>
        <p
          className="text-base leading-[1.8] sm:text-lg"
          style={{ color: 'var(--text-secondary)' }}
        >
          Stay Warm Tonight hadir sebagai tempat singgah yang sederhana. Anda
          cukup membuka halaman ini, menekan satu tombol besar untuk memutar
          suara lembut, lalu meletakkan kembali ponsel Anda dan membiarkan mata
          beristirahat.
        </p>
      </section>

      <section
        aria-labelledby="judul-nilai"
        className="mt-14 border-t pt-12"
        style={{ borderColor: 'var(--border)' }}
      >
        <h2
          id="judul-nilai"
          className="text-2xl font-semibold"
          style={{ color: 'var(--text-primary)' }}
        >
          Nilai yang kami pegang
        </h2>

        <dl className="m-0 mt-8 divide-y border-y" style={{ borderColor: 'var(--border)' }}>
          {CORE_VALUES.map((item) => (
            <div
              key={item.title}
              className="py-6"
              style={{ borderColor: 'var(--border)' }}
            >
              <dt
                className="text-lg font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                {item.title}
              </dt>
              <dd
                className="m-0 mt-2 text-base leading-[1.75]"
                style={{ color: 'var(--text-secondary)' }}
              >
                {item.description}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section
        aria-labelledby="judul-cara-kerja"
        className="mt-14 border-t pt-12"
        style={{ borderColor: 'var(--border)' }}
      >
        <h2
          id="judul-cara-kerja"
          className="text-2xl font-semibold"
          style={{ color: 'var(--text-primary)' }}
        >
          Bagaimana suara dibuat
        </h2>
        <p
          className="mt-4 text-base leading-[1.8]"
          style={{ color: 'var(--text-secondary)' }}
        >
          Seluruh audio tenang pada situs ini dibangkitkan langsung di dalam
          peramban perangkat Anda menggunakan teknologi Web Audio API. Artinya,
          suara dapat diputar dengan lancar tanpa mengunduh berkas besar, tanpa
          iklan pihak ketiga, dan tanpa pelacakan aktivitas mendengarkan Anda.
        </p>

        <div className="mt-8">
          <button
            type="button"
            onClick={onGoToAudio}
            className="btn-primary inline-flex min-h-[54px] cursor-pointer items-center justify-center rounded-xl px-7 text-base font-semibold transition-colors"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-text)',
            }}
          >
            Buka Pemutar Audio
          </button>
        </div>
      </section>
    </div>
  );
}
