import { ArrowRight, Info } from 'lucide-react';

interface HomePageProps {
  onGoToAudio: () => void;
  onGoToAbout: () => void;
}

const GENTLE_STEPS = [
  {
    number: '1',
    title: 'Tarik napas',
    description:
      'Sadari bahwa Anda sekarang sudah terbangun dan aman. Letakkan bahu Anda dengan rileks, lalu tarik napas perlahan satu kali.',
  },
  {
    number: '2',
    title: 'Pilih suara yang nyaman',
    description:
      'Putar panduan napas 4-7-8, alunan grounding, hujan lembut, atau brown noise sesuai suara yang terasa paling menenangkan malam ini.',
  },
  {
    number: '3',
    title: 'Istirahatkan mata',
    description:
      'Atur pengatur waktu tidur dan aktifkan fitur redupkan layar. Anda tidak perlu terus melihat layar sambil menunggu rasa tenang datang.',
  },
];

export function HomePage({ onGoToAudio, onGoToAbout }: HomePageProps) {
  return (
    <div className="mx-auto max-w-4xl px-5 py-12 sm:px-8 sm:py-20">
      {/* Bagian Hero */}
      <section aria-labelledby="judul-utama" className="pb-16 sm:pb-20">
        <h1
          id="judul-utama"
          className="max-w-2xl text-[clamp(2.4rem,5.5vw,3.75rem)] font-semibold tracking-tight"
          style={{ color: 'var(--text-primary)' }}
        >
          Stay Warm Tonight
        </h1>

        <p
          className="mt-5 max-w-2xl text-[clamp(1.15rem,2.2vw,1.38rem)] font-medium leading-relaxed"
          style={{ color: 'var(--text-primary)' }}
        >
          Tempat yang tenang untuk menenangkan napas dan hati setelah terbangun
          dari mimpi buruk.
        </p>

        <p
          className="mt-4 max-w-2xl text-base leading-[1.75] sm:text-lg"
          style={{ color: 'var(--text-secondary)' }}
        >
          Merasakan mimpi buruk atau kesusahan tidur? Anda tidak sendirian di
          malam yang terasa berat. Audio di Stay Warm Tonight hadir sebagai
          teman yang lembut menemani sampai diri Anda merasa nyaman untuk
          beristirahat.
        </p>

        <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={onGoToAudio}
            aria-label="Dengarkan audio sekarang, buka halaman pemutar audio"
            className="btn-primary inline-flex min-h-[56px] w-full cursor-pointer items-center justify-center gap-3 rounded-xl px-8 text-base font-semibold transition-colors sm:w-auto sm:text-lg"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-text)',
            }}
          >
            <span>Dengarkan Audio Sekarang</span>
            <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onGoToAbout}
            className="inline-flex min-h-[52px] cursor-pointer items-center justify-center rounded-xl border px-5 text-base font-medium transition-colors hover:opacity-85"
            style={{
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
              backgroundColor: 'var(--bg-subtle)',
            }}
          >
            Tentang ruang ini
          </button>
        </div>
      </section>

      {/* Panduan 3 langkah lembut */}
      <section
        aria-labelledby="judul-panduan"
        className="border-t pt-14 sm:pt-16"
        style={{ borderColor: 'var(--border)' }}
      >
        <h2
          id="judul-panduan"
          className="text-2xl font-semibold sm:text-[1.75rem]"
          style={{ color: 'var(--text-primary)' }}
        >
          Tiga langkah sederhana malam ini
        </h2>
        <p
          className="mt-3 max-w-2xl text-base leading-relaxed"
          style={{ color: 'var(--text-secondary)' }}
        >
          Tidak perlu terburu-buru untuk langsung tertidur. Cukup mulai dari
          satu langkah kecil yang terasa ringan.
        </p>

        <ol className="m-0 mt-10 grid list-none gap-8 p-0 md:grid-cols-3 md:gap-10">
          {GENTLE_STEPS.map((step) => (
            <li
              key={step.number}
              className="flex flex-col border-t pt-6"
              style={{ borderColor: 'var(--accent-warm)' }}
            >
              <span
                className="text-sm font-semibold tabular-nums"
                style={{ color: 'var(--accent-warm-text)' }}
              >
                Langkah {step.number}
              </span>
              <h3
                className="mt-2 text-xl font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                {step.title}
              </h3>
              <p
                className="mt-3 text-base leading-[1.7]"
                style={{ color: 'var(--text-secondary)' }}
              >
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* Penafian medis / relaksasi yang tenang */}
      <section
        aria-labelledby="judul-catatan-tenang"
        className="mt-16 border-t pt-8"
        style={{ borderColor: 'var(--border)' }}
      >
        <h2
          id="judul-catatan-tenang"
          className="inline-flex items-center gap-2 text-base font-semibold"
          style={{ color: 'var(--text-primary)' }}
        >
          <Info
            className="h-4 w-4 shrink-0"
            style={{ color: 'var(--accent-sage)' }}
            aria-hidden="true"
          />
          <span>Catatan penting</span>
        </h2>
        <p
          className="mt-2 max-w-3xl text-sm leading-[1.75]"
          style={{ color: 'var(--text-secondary)' }}
        >
          Stay Warm Tonight disediakan untuk tujuan relaksasi dan pendampingan
          ketenangan umum. Layanan ini bukan pengganti perawatan medis,
          diagnosis, maupun terapi psikologis. Jika mimpi buruk atau rasa cemas
          sering mengganggu keseharian Anda, pertimbangkan untuk berbicara
          dengan orang terdekat yang dipercaya atau tenaga kesehatan
          profesional.
        </p>
      </section>
    </div>
  );
}
