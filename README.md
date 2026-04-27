# Ular Tangga Math Challenge

Game edukasi ular tangga dengan soal matematika pecahan.

## Struktur Project (ES Modules)

```
ulertangga/
├── index.html          ← Entry point + HTML structure
├── css/
│   └── style.css       ← Semua styles
└── js/
    ├── constants.js    ← boardMap, playerColors, TOTAL_CELLS
    ├── state.js        ← Central mutable state (singleton)
    ├── elements.js     ← Cache elemen DOM
    ├── svg.js          ← Drawing ular & tangga (SVG)
    ├── board.js        ← Init board, koordinat, posisi bidak
    ├── ui.js           ← applyTurnUI, showMessage, nextTurn
    ├── quiz.js         ← Soal matematika, timer, handle jawaban
    └── game.js         ← Entry point, movePlayer, resetGame, events
```

## Dependency Tree (Zero Circular Dependency)

```
constants  (no deps)
state      (no deps)
elements   (no deps — hanya DOM queries)
svg        ← state, elements
board      ← constants, state, elements, svg
ui         ← state, elements, svg
quiz       ← state, elements, board, svg, ui
game       ← constants, state, elements, board, svg, ui, quiz
```

## Cara Menjalankan

ES Modules **tidak bisa** dijalankan langsung via `file://` (CORS error).
Butuh HTTP server lokal:

```bash
# Opsi 1: Python (built-in, macOS/Linux)
cd ulertangga
python3 -m http.server 8080
# Buka: http://localhost:8080

# Opsi 2: Node.js
npx serve .
# Buka: http://localhost:3000

# Opsi 3: VS Code
# Install ekstensi "Live Server" → klik kanan index.html → Open with Live Server
```

## Menambah Fitur Baru

- **Tambah soal baru**: Edit `_generateFractionQuestion()` di `quiz.js`
- **Ubah layout papan**: Edit `boardMap` di `constants.js`
- **Tambah pemain**: Edit `playerColors` di `constants.js`
- **Ubah tampilan**: Edit `css/style.css`
- **Logika game**: Edit `game.js`
