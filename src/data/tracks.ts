export type SoundPreset =
  | 'breathing-478'
  | 'grounding-pad'
  | 'gentle-rain'
  | 'brown-noise';

export interface AudioTrack {
  id: string;
  preset: SoundPreset;
  title: string;
  shortTitle: string;
  durationLabel: string;
  /** Durasi dalam detik; null berarti putar berkelanjutan (loop alami) */
  durationSeconds: number | null;
  defaultLoop: boolean;
  category: string;
  summary: string;
  soundDescription: string;
  transcript: string[];
}

export const AUDIO_TRACKS: AudioTrack[] = [
  {
    id: 'napas-478',
    preset: 'breathing-478',
    title: 'Panduan Napas 4-7-8 (3 Menit)',
    shortTitle: 'Panduan Napas 4-7-8',
    durationLabel: '3 menit',
    durationSeconds: 180,
    defaultLoop: false,
    category: 'Latihan napas',
    summary:
      'Ritme nada rendah yang lembut untuk menuntun napas Anda masuk 4 detik, tahan lembut 7 detik, dan hembuskan perlahan 8 detik. Cocok saat jantung terasa berdebar setelah terbangun.',
    soundDescription:
      'Nada harmonik rendah yang naik perlahan saat menarik napas, menetap tenang saat menahan, dan menurun lembut saat menghembuskan napas, beralaskan suara latar halus.',
    transcript: [
      'Anda sudah terjaga dan Anda berada di tempat yang aman sekarang. Tidak ada yang perlu dikejar malam ini.',
      'Letakkan satu tangan di dada atau perut. Biarkan bahu turun dan rahang sedikit rileks.',
      'Saat nada perlahan meninggi, tarik napas pelan melalui hidung selama 4 hitungan: satu, dua, tiga, empat.',
      'Saat nada menetap tenang, tahan napas dengan lembut tanpa memaksakan selama 7 hitungan.',
      'Saat nada perlahan menurun, hembuskan napas panjang melalui mulut atau hidung selama 8 hitungan. Biarkan ketegangan ikut keluar.',
      'Ulangi ritme ini dengan santai. Jika terasa terlalu panjang, sesuaikan saja dengan kenyamanan napas Anda sendiri.',
    ],
  },
  {
    id: 'grounding-mimpi-buruk',
    preset: 'grounding-pad',
    title: 'Grounding Setelah Mimpi Buruk (5 Menit)',
    shortTitle: 'Grounding Setelah Mimpi Buruk',
    durationLabel: '5 menit',
    durationSeconds: 300,
    defaultLoop: false,
    category: 'Penyesuaian diri',
    summary:
      'Alunan pad hangat berfrekuensi rendah yang dirancang untuk membantu pikiran kembali ke masa kini dan menyadari bahwa mimpi tadi sudah berakhir.',
    soundDescription:
      'Dengungan lembut bernada hangat (seperti instrumen gesek pelan dari kejauhan) tanpa perubahan volume mendadak.',
    transcript: [
      'Tarik napas pelan. Mimpi buruk tadi hanya gambaran di dalam pikiran, dan sekarang mimpi itu sudah selesai.',
      'Rasakan berat tubuh Anda di atas kasur. Punggung, bahu, dan kaki Anda ditopang dengan aman.',
      'Sentuh selimut atau sprei di dekat tangan Anda. Perhatikan apakah teksturnya lembut, sejuk, atau hangat.',
      'Dengarkan satu suara nyata di sekitar kamar — mungkin kipas angin, detak jam, atau suara lembut dari audio ini.',
      'Jika Anda masih merasa tegang, tidak apa-apa. Anda tidak harus langsung tertidur; cukup beristirahat dengan tenang terlebih dahulu.',
    ],
  },
  {
    id: 'hujan-malam-lembut',
    preset: 'gentle-rain',
    title: 'Suara Hujan Lembut di Malam Hari (10 Menit)',
    shortTitle: 'Suara Hujan Lembut di Malam Hari',
    durationLabel: '10 menit',
    durationSeconds: 600,
    defaultLoop: true,
    category: 'Suara alam',
    summary:
      'Rintik hujan malam yang stabil dan teredam, seperti hujan yang turun pelan di balik jendela tertutup. Membantu menenangkan pikiran yang ramai.',
    soundDescription:
      'Desir pink noise yang disaring lembut agar tidak tajam di telinga, dengan variasi halus menyerupai angin dan rintik hujan yang tenang.',
    transcript: [
      'Tidak ada panduan suara yang mengharuskan Anda fokus. Anda boleh menutup mata atau membiarkan layar ini redup.',
      'Bayangkan Anda berada di dalam ruangan hangat dan kering, sementara di luar hujan turun pelan tanpa tergesa-gesa.',
      'Biarkan suara hujan yang rata menjadi latar aman untuk pikiran Anda. Jika pikiran melayang, biarkan saja lewat seperti tetes hujan di kaca.',
      'Pengaturan ulang otomatis aktif untuk trek ini agar suara tidak berhenti tiba-tiba saat Anda hampir terlelap. Anda juga bisa memasang pengatur waktu tidur kapan saja.',
    ],
  },
  {
    id: 'brown-noise-tenang',
    preset: 'brown-noise',
    title: 'Brown Noise Tenang (Loop)',
    shortTitle: 'Brown Noise Tenang',
    durationLabel: 'Berkelanjutan',
    durationSeconds: null,
    defaultLoop: true,
    category: 'Suara latar',
    summary:
      'Suara latar bernada dalam dan lembut menyerupai desir udara malam yang sangat pelan. Ideal untuk menyamarkan suara mengejutkan di sekitar kamar.',
    soundDescription:
      'Brown noise terfilter frekuensi rendah yang halus, rata, dan minim frekuensi tinggi sehingga nyaman didengar lama dengan volume kecil.',
    transcript: [
      'Brown noise memiliki nada yang lebih dalam dibandingkan white noise, sehingga terasa lebih lembut di telinga yang lelah.',
      'Suara ini berjalan terus tanpa jeda atau perubahan mendadak, cocok sebagai teman tidur sepanjang malam atau hingga pengatur waktu tidur mematikan audio secara perlahan.',
      'Saran: atur volume secukupnya hingga terasa seperti selimut suara tipis di latar belakang.',
    ],
  },
];

export const SLEEP_TIMER_OPTIONS = [
  { minutes: 0, label: 'Mati' },
  { minutes: 5, label: '5 menit' },
  { minutes: 10, label: '10 menit' },
  { minutes: 15, label: '15 menit' },
  { minutes: 30, label: '30 menit' },
] as const;

export type BreathingPhase =
  | 'Tarik napas perlahan (4 detik)'
  | 'Tahan dengan lembut (7 detik)'
  | 'Hembuskan perlahan (8 detik)'
  | '';

export function formatSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
