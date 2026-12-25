import { type FormEvent, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Info,
  Mail,
} from 'lucide-react';

interface ContactPageProps {
  onAnnounce: (message: string) => void;
}

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

const PLACEHOLDER_EMAIL = 'halo@staywarmtonight.example';

export function ContactPage({ onAnnounce }: ContactPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (!name.trim()) {
      nextErrors.name =
        'Peringatan: mohon tuliskan nama atau panggilan Anda terlebih dahulu.';
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email =
        'Peringatan: format alamat email belum tepat. Anda juga boleh mengosongkan kolom ini.';
    }
    if (!message.trim() || message.trim().length < 6) {
      nextErrors.message =
        'Peringatan: mohon tuliskan pesan atau saran Anda minimal beberapa kata.';
    }
    return nextErrors;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      setSubmitted(false);
      onAnnounce(
        'Mohon periksa kembali kolom formulir yang masih perlu dilengkapi.'
      );
      return;
    }

    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
    onAnnounce(
      'Berhasil. Terima kasih, pesan Anda telah dicatat pada tampilan pratinjau ini.'
    );
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PLACEHOLDER_EMAIL);
      setCopied(true);
      onAnnounce('Alamat email berhasil disalin.');
      window.setTimeout(() => setCopied(false), 3000);
    } catch {
      onAnnounce(
        `Silakan salin alamat email ini secara manual: ${PLACEHOLDER_EMAIL}`
      );
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
      <h1
        className="text-[clamp(2rem,4vw,2.75rem)] font-semibold tracking-tight"
        style={{ color: 'var(--text-primary)' }}
      >
        Hubungi Kami
      </h1>
      <p
        className="mt-3 max-w-2xl text-base leading-[1.75] sm:text-lg"
        style={{ color: 'var(--text-secondary)' }}
      >
        Punya masukan soal kenyamanan suara, aksesibilitas pembaca layar, atau
        hal lain yang bisa kami perbaiki? Kami senang mendengarnya.
      </p>

      {/* Kontak email statis */}
      <section
        aria-labelledby="judul-email"
        className="theme-surface mt-8 flex flex-col gap-4 rounded-2xl p-6 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-start gap-3.5">
          <Mail
            className="mt-1 h-5 w-5 shrink-0"
            style={{ color: 'var(--accent)' }}
            aria-hidden="true"
          />
          <div>
            <h2
              id="judul-email"
              className="text-base font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              Alamat email kontak
            </h2>
            <a
              href={`mailto:${PLACEHOLDER_EMAIL}`}
              className="mt-1 inline-block font-medium underline underline-offset-4"
              style={{ color: 'var(--accent)' }}
            >
              {PLACEHOLDER_EMAIL}
            </a>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopyEmail}
          aria-label={`Salin alamat email ${PLACEHOLDER_EMAIL}`}
          className="inline-flex min-h-[48px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border px-5 text-sm font-medium transition-colors"
          style={{
            backgroundColor: copied
              ? 'var(--accent-sage-soft)'
              : 'var(--bg-subtle)',
            borderColor: copied
              ? 'var(--accent-sage)'
              : 'var(--border-strong)',
            color: 'var(--text-primary)',
          }}
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Email tersalin</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Salin email</span>
            </>
          )}
        </button>
      </section>

      {/* Formulir Kontak Aksesibel */}
      <section aria-labelledby="judul-formulir" className="mt-12">
        <h2
          id="judul-formulir"
          className="text-2xl font-semibold"
          style={{ color: 'var(--text-primary)' }}
        >
          Kirim pesan
        </h2>

        {submitted && (
          <div
            role="status"
            aria-live="polite"
            className="mt-6 flex items-start gap-3 rounded-xl border p-5"
            style={{
              backgroundColor: 'var(--success-bg)',
              borderColor: 'var(--success-border)',
              color: 'var(--success-text)',
            }}
          >
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0"
              aria-hidden="true"
            />
            <div>
              <p className="text-base font-semibold">
                Berhasil: terima kasih sudah menulis pesan.
              </p>
              <p
                className="mt-1.5 text-sm leading-relaxed"
                style={{ color: 'var(--text-primary)' }}
              >
                Formulir ini berjalan di sisi peramban sebagai pratinjau
                sehingga tidak mengirim data ke server luar. Untuk korespondensi
                nyata, Anda dapat menggunakan email kontak di atas.
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-6">
          <div>
            <label
              htmlFor="kontak-nama"
              className="block text-base font-medium"
              style={{ color: 'var(--text-primary)' }}
            >
              Nama{' '}
              <span style={{ color: 'var(--text-secondary)' }}>(wajib)</span>
            </label>
            <input
              id="kontak-nama"
              name="nama"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) {
                  setErrors((prev) => ({ ...prev, name: undefined }));
                }
              }}
              aria-required="true"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'error-nama' : undefined}
              className="mt-2 min-h-[52px] w-full rounded-xl border px-4 text-base transition-colors"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderWidth: errors.name ? '2px' : '1px',
                borderColor: errors.name
                  ? 'var(--error-border)'
                  : 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            />
            {errors.name && (
              <p
                id="error-nama"
                role="alert"
                className="mt-2 flex items-start gap-2 rounded-lg border px-3.5 py-2.5 text-sm leading-relaxed"
                style={{
                  backgroundColor: 'var(--error-bg)',
                  borderColor: 'var(--error-border)',
                  color: 'var(--error-text)',
                }}
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{errors.name}</span>
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="kontak-email"
              className="block text-base font-medium"
              style={{ color: 'var(--text-primary)' }}
            >
              Email{' '}
              <span style={{ color: 'var(--text-secondary)' }}>(opsional)</span>
            </label>
            <input
              id="kontak-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) {
                  setErrors((prev) => ({ ...prev, email: undefined }));
                }
              }}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={
                errors.email ? 'petunjuk-email error-email' : 'petunjuk-email'
              }
              className="mt-2 min-h-[52px] w-full rounded-xl border px-4 text-base transition-colors"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderWidth: errors.email ? '2px' : '1px',
                borderColor: errors.email
                  ? 'var(--error-border)'
                  : 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            />
            <p
              id="petunjuk-email"
              className="mt-1.5 text-sm"
              style={{ color: 'var(--text-secondary)' }}
            >
              Isi hanya jika Anda berkenan menerima balasan.
            </p>
            {errors.email && (
              <p
                id="error-email"
                role="alert"
                className="mt-2 flex items-start gap-2 rounded-lg border px-3.5 py-2.5 text-sm leading-relaxed"
                style={{
                  backgroundColor: 'var(--error-bg)',
                  borderColor: 'var(--error-border)',
                  color: 'var(--error-text)',
                }}
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{errors.email}</span>
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="kontak-pesan"
              className="block text-base font-medium"
              style={{ color: 'var(--text-primary)' }}
            >
              Pesan{' '}
              <span style={{ color: 'var(--text-secondary)' }}>(wajib)</span>
            </label>
            <textarea
              id="kontak-pesan"
              name="pesan"
              rows={5}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (errors.message) {
                  setErrors((prev) => ({ ...prev, message: undefined }));
                }
              }}
              aria-required="true"
              aria-invalid={Boolean(errors.message)}
              aria-describedby={errors.message ? 'error-pesan' : undefined}
              className="mt-2 w-full resize-y rounded-xl border p-4 text-base leading-relaxed transition-colors"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderWidth: errors.message ? '2px' : '1px',
                borderColor: errors.message
                  ? 'var(--error-border)'
                  : 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            />
            {errors.message && (
              <p
                id="error-pesan"
                role="alert"
                className="mt-2 flex items-start gap-2 rounded-lg border px-3.5 py-2.5 text-sm leading-relaxed"
                style={{
                  backgroundColor: 'var(--error-bg)',
                  borderColor: 'var(--error-border)',
                  color: 'var(--error-text)',
                }}
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{errors.message}</span>
              </p>
            )}
          </div>

          <button
            type="submit"
            className="btn-primary inline-flex min-h-[54px] w-full cursor-pointer items-center justify-center rounded-xl px-8 text-base font-semibold transition-colors sm:w-auto"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-text)',
            }}
          >
            Kirim Pesan
          </button>
        </form>
      </section>

      {/* Pengingat tenang bahwa situs bukan layanan darurat medis */}
      <section
        aria-labelledby="judul-darurat"
        className="mt-14 border-t pt-8"
        style={{ borderColor: 'var(--border)' }}
      >
        <h2
          id="judul-darurat"
          className="inline-flex items-center gap-2 text-base font-semibold"
          style={{ color: 'var(--text-primary)' }}
        >
          <Info
            className="h-4 w-4 shrink-0"
            style={{ color: 'var(--accent-sage)' }}
            aria-hidden="true"
          />
          <span>Pengingat mengenai bantuan darurat</span>
        </h2>
        <p
          className="mt-2 max-w-2xl text-sm leading-[1.75]"
          style={{ color: 'var(--text-secondary)' }}
        >
          Stay Warm Tonight dibuat untuk menemani relaksasi umum dan tidak
          menyediakan penanganan medis atau psikologis darurat. Apabila Anda
          sedang merasa tidak aman atau mengalami tekanan yang sangat berat,
          mohon segera hubungi orang terdekat yang Anda percaya, fasilitas
          kesehatan, atau layanan darurat setempat.
        </p>
      </section>
    </div>
  );
}
