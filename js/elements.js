// ============================================================
// elements.js — Cache elemen DOM
//
// <script type="module"> bersifat deferred, jadi DOM sudah
// siap saat modul ini dieksekusi. Aman untuk query di sini.
// Semua modul cukup import dari sini, bukan document.getElementById
// berulang-ulang.
// ============================================================

export const btnRoll          = document.getElementById('btn-roll');
export const btnReset         = document.getElementById('btn-reset');
export const diceEl           = document.getElementById('dice');
export const turnIndicator    = document.getElementById('turn-indicator');
export const boardEl          = document.getElementById('board');
export const tokensContainer  = document.getElementById('tokens-container');
export const statsContainer   = document.getElementById('stats-container');
export const msgOverlay       = document.getElementById('msg-overlay');
export const btnCloseMsg      = document.getElementById('btn-close-msg');
export const quizOverlay      = document.getElementById('quiz-overlay');
export const timerBar         = document.getElementById('timer-bar');
export const quizType         = document.getElementById('quiz-type');
export const questionDisplay  = document.getElementById('question-display');
export const optionsContainer = document.getElementById('options-container');
export const svgLayer         = document.getElementById('svg-layer');
export const boardContainer   = document.getElementById('board-container');
