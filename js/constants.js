// ============================================================
// constants.js — Data statis & konfigurasi permainan
// Tidak ada dependency ke modul lain.
// ============================================================

export const TOTAL_CELLS = 100;
export const BOARD_SIZE  = 10;

export const boardMap = {
    // Tangga (Naik)
    2: 23, 4: 14, 9: 31, 20: 38, 28: 84,
    40: 59, 51: 67, 63: 81, 71: 91, 80: 99,
    // Ular (Turun)
    17: 7, 36: 12, 49: 11, 54: 34, 62: 19,
    64: 60, 87: 24, 93: 73, 95: 75, 98: 78,
};

export const playerColors = [
    { id: 'P1', colorName: 'Biru',  hex: '#3b82f6' },
    { id: 'P2', colorName: 'Merah', hex: '#ef4444' },
    { id: 'P3', colorName: 'Hijau', hex: '#10b981' },
    { id: 'P4', colorName: 'Ungu',  hex: '#8b5cf6' },
    { id: 'P5', colorName: 'Oren',  hex: '#f59e0b' },
];
