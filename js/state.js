// ============================================================
// state.js — Central state permainan
//
// Semua modul import objek `state` yang sama (singleton).
// Mutasi langsung: state.turnIndex = 1, state.isMoving = true
// ============================================================

export const state = {
    // Data pemain
    players:         [],

    // Kontrol giliran
    turnIndex:       0,

    // Kill-switch async movePlayer: increment tiap reset
    gameId:          0,

    // Guard tombol & input
    isMoving:        false,
    isAnswerHandled: false,

    // Koordinat pusat tiap kotak (diisi oleh board.js)
    cellCoordinates: {},

    // Handle timer quiz (untuk clearInterval)
    timerInterval:   null,

    // Handle resize listener (untuk removeEventListener saat re-init)
    resizeHandler:   null,

    // Callback pesan modal
    msgCallback:     null,

    // Bank soal dari JSON (immutable reference)
    questionBank:    {},

    // Antrian soal per kotak — di-shuffle, dikonsumsi satu per satu
    questionQueues:  {},
};
