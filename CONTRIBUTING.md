# Panduan Kontribusi

Terima kasih ingin membantu SeduhSetara! 🙌 Kamu tidak harus programmer untuk berkontribusi.

## Cara membantu

| Kamu adalah... | Kamu bisa membantu dengan... |
|---|---|
| Barista atau trainer | Menulis atau memeriksa materi, memberi masukan langkah yang kurang jelas |
| Teman Tuli / juru bahasa isyarat | Membuat video BISINDO untuk setiap langkah |
| Fotografer | Mengganti emoji dengan foto langkah yang jelas |
| Programmer | Mengerjakan issue berlabel `good first issue` |
| Siapa saja | Melaporkan masalah aksesibilitas lewat tab **Issues** |

## Aturan materi

- Satu langkah = satu tindakan.
- Kalimat pendek dan sederhana. Hindari istilah asing tanpa penjelasan.
- Setiap gambar wajib punya penjelasan (`imageAlt`) untuk pembaca layar.
- Tulis peringatan keselamatan di bagian `tip` (air panas, uap, pisau, dll).

## Aturan kode

- **Aksesibilitas wajib**: bisa dipakai dengan keyboard saja, ramah pembaca layar, kontras cukup, tombol minimal 48 piksel.
- Teks tampilan dalam Bahasa Indonesia.
- Jaga aplikasi tetap ringan: hindari menambah library besar.
- Sebelum mengirim Pull Request, jalankan:

```bash
npm run lint
npm run build
```

## Langkah mengirim perubahan

1. *Fork* repositori ini.
2. Buat *branch* baru, misalnya `materi-latte-art`.
3. Lakukan perubahan, lalu *commit*.
4. Buka **Pull Request** dan jelaskan apa yang kamu ubah.

Dengan berkontribusi, kamu setuju mengikuti [Kode Etik](CODE_OF_CONDUCT.md) kami.
