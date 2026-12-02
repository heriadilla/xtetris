# XTetris

Game Tetris retro berbasis web (HTML + CSS + JavaScript + Canvas), tanpa dependency dan tanpa build tool.

## Menjalankan

Buka `index.html` langsung di browser. Semua aset lokal, jadi bisa juga di-deploy ke hosting statis apa pun.

Jika ingin memakai server lokal:

```bash
npx serve .
```

## Fitur

- Level naik setiap 1.000 skor; kecepatan jatuh balok meningkat tiap level (minimum 90 ms/baris).
- Pause dengan tombol Pause / `P` / `Esc`, lalu bisa lanjut, ulangi, atau langsung ke menu utama.
- Rekor skor, level, dan baris tersimpan otomatis di `localStorage`; muncul badge **NEW RECORD** saat rekor terlewati.
- Kontrol keyboard dan touchscreen (tombol on-screen + gestur di papan).
- SFX retro disintesis dengan Web Audio API (tanpa file audio), bisa dimatikan.
- Efek baris hancur: baris berkedip, pecahan partikel, getar layar, dan popup skor.
- 7-bag randomizer, rotasi SRS + wall kick, ghost piece, hold piece, dan preview 3 balok.
- Layout responsif desktop, portrait, dan landscape.

## Kontrol

| Aksi | Keyboard | Touch |
| --- | --- | --- |
| Geser | `←` / `→` | tombol ◀ / ▶ atau swipe |
| Soft drop | `↓` | tombol ▼ |
| Hard drop | `Space` | tombol JATUH atau swipe bawah |
| Putar CW | `↑` / `X` | tombol PUTAR atau tap papan |
| Putar CCW | `Z` | — |
| Hold | `C` / `Shift` | tombol HOLD |
| Pause | `P` / `Esc` | tombol pause |
| Mute | `M` | tombol suara |

## Struktur

```
index.html
css/style.css
js/config.js      konstanta & warna
js/storage.js     rekor & preferensi
js/audio.js       SFX WebAudio
js/pieces.js      tetromino, rotasi SRS, 7-bag
js/board.js       grid, tabrakan, hapus baris
js/effects.js     partikel, getar, popup
js/renderer.js    render papan & preview
js/game.js        state game, skor, level, pause
js/ui.js          layar, HUD, rekor
js/input.js       keyboard, touch, gestur
js/main.js        bootstrap & game loop
```
