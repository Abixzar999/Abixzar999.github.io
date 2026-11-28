// Teks latihan Bahasa Indonesia (teks nyata, bukan statistik karangan).
// Tidak ada tanda baca yang tidak perlu; spasi dihitung sebagai karakter.

export const INDONESIAN_TEXTS = [
  'Kebiasaan baik dibentuk dari hal kecil yang dilakukan setiap hari. ' +
    'Mengetik dengan tenang, menata pikiran, lalu menulis hasilnya, ' +
    'membuat pekerjaan terasa lebih ringan.',
  'Belajar mengetik bukan tentang membalap dengan orang lain. ' +
    'Fokus pada posisi jari, ketenangan, dan ketelitian. ' +
    'Kecepatan akan datang sendiri setelah akurasi terbentuk.',
  'Bahasa Indonesia kaya kata yang sederhana. ' +
    'Satu kalimat yang jelas sering kali lebih kuat daripada tiga kalimat yang mengembung. ' +
    'Tulis apa yang kamu maksud, lalu baca kembali.',
  'Pagi hari, kota perlahan bangun. ' +
    'Suara langkah, percakapan, dan dering kendaraan menyatu. ' +
    'Di antara kesibukan itu, ada waktu singkat untuk mengetik sepuluh kalimat.',
  'Sebuah kunci penting tidak harus keras dipukul. ' +
    'Jari yang rileks, pergelangan yang stabil, dan ritme yang teratur ' +
    'membuat kalimat panjang pun terasa mudah.',
  'Data baik berasal dari catatan yang jujur. ' +
    'Catat kecepatan, catat kesalahan, lalu bandingkan dengan dirimu kemarin. ' +
    'Kemajuan kecil tetap kemajuan.',
];

export function pickRandomText(rand = Math.random, exclude = null) {
  const pool = exclude
    ? INDONESIAN_TEXTS.filter((t) => t !== exclude)
    : INDONESIAN_TEXTS;
  const list = pool.length > 0 ? pool : INDONESIAN_TEXTS;
  const i = Math.floor(rand() * list.length);
  return list[Math.min(i, list.length - 1)];
}
