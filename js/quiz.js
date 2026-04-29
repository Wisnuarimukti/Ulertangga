// ============================================================
// quiz.js — Sistem soal matematika (JSON-based)
// Dependencies: state, elements, board, svg, ui
//
// Soal di-load dari data/questions.json.
// Setiap kotak punya 5 variasi soal yang di-shuffle.
// Kalau 5 soal habis → shuffle ulang agar pola tidak terbaca.
// ============================================================

import { state } from './state.js';
import {
    quizOverlay, timerBar, quizType,
    questionDisplay, optionsContainer
} from './elements.js';
import { updateTokenPositions } from './board.js';
import { highlightPath } from './svg.js';
import { showMessage, nextTurn, formatFraction } from './ui.js';

// --- PUBLIC ---

/**
 * Load soal ke state, lalu init antrian per kotak.
 * @param {Object|null} customData — jika ada, pakai ini; jika null, fetch default JSON.
 */
export async function loadQuestions(customData = null) {
    if (customData) {
        state.questionBank = customData;
    } else {
        const res  = await fetch('data/questions.json');
        const data = await res.json();
        state.questionBank = data;
    }
    _initQueues();
}

/**
 * Reset antrian soal (shuffle ulang semua kotak).
 * Dipanggil saat resetGame() agar urutan soal fresh.
 */
export function resetQuestionQueues() {
    _initQueues();
}

export function triggerMathEncounter(player, targetCell) {
    state.isAnswerHandled = false;

    const isLadder = targetCell > player.pos;
    highlightPath(player.pos);

    const qObj = _getNextQuestion(player.pos);
    _openQuiz(qObj, player, isLadder, targetCell);
}

// --- PRIVATE ---

/**
 * Inisialisasi antrian soal: copy dari bank, shuffle per kotak.
 */
function _initQueues() {
    state.questionQueues = {};
    for (const [cell, questions] of Object.entries(state.questionBank)) {
        state.questionQueues[cell] = _shuffle([...questions]);
    }
}

/**
 * Ambil soal berikutnya dari antrian kotak.
 * Kalau antrian habis → isi ulang dari bank & shuffle.
 */
function _getNextQuestion(cellNum) {
    const key = String(cellNum);

    if (!state.questionQueues[key] || state.questionQueues[key].length === 0) {
        // Refill & shuffle
        state.questionQueues[key] = _shuffle([...state.questionBank[key]]);
    }

    return state.questionQueues[key].pop();
}

/**
 * Fisher-Yates shuffle — O(n), unbiased.
 */
function _shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function _openQuiz(qObj, player, isLadder, targetCell) {
    quizType.textContent = isLadder ? '🪜 TANTANGAN TANGGA!' : '🐍 JEBAKAN ULAR!';
    quizType.className = isLadder ? 'type-ladder' : 'type-snake';

    questionDisplay.innerHTML = formatFraction(qObj.question);
    optionsContainer.innerHTML = '';

    qObj.options.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.className = 'btn-option';
        btn.innerHTML = formatFraction(opt);
        btn.addEventListener('click', () =>
            _handleAnswer(idx, qObj.correct, player, isLadder, targetCell)
        );
        optionsContainer.appendChild(btn);
    });

    quizOverlay.style.display = 'flex';
    _startTimer(qObj.timer, () =>
        _handleAnswer(-1, qObj.correct, player, isLadder, targetCell)
    );
}

function _startTimer(duration, timeoutCallback) {
    // Bersihkan timer sebelumnya — hindari overlap
    clearInterval(state.timerInterval);

    timerBar.style.width = '100%';
    timerBar.style.backgroundColor = '#22c55e';

    const startTime = Date.now();

    state.timerInterval = setInterval(() => {
        const elapsed = (Date.now() - startTime) / 1000;
        const timeLeft = Math.max(0, duration - elapsed);
        const pct = (timeLeft / duration) * 100;

        timerBar.style.width = `${pct}%`;
        if (pct <= 30) timerBar.style.backgroundColor = '#ef4444';

        if (timeLeft <= 0) {
            clearInterval(state.timerInterval);
            timeoutCallback();
        }
    }, 80);
}

async function _handleAnswer(selectedIdx, correctIdx, player, isLadder, targetCell) {
    // Guard double-call (timer + klik bersamaan)
    if (state.isAnswerHandled) return;
    state.isAnswerHandled = true;
    clearInterval(state.timerInterval);

    const buttons = optionsContainer.querySelectorAll('.btn-option');
    const isCorrect = selectedIdx === correctIdx;
    const isTimeout = selectedIdx === -1;

    buttons.forEach(b => b.disabled = true);
    if (!isTimeout) buttons[selectedIdx].classList.add(isCorrect ? 'correct' : 'wrong');
    if (!isCorrect) buttons[correctIdx].classList.add('correct');

    await new Promise(r => setTimeout(r, 1500));
    quizOverlay.style.display = 'none';

    let title, msg, shouldMove = false;

    if (isLadder) {
        if (isCorrect) {
            title = '✅ JAWABAN BENAR!';
            msg = 'Kamu Mendapatkan akses naik tangga, lanjutkan! 🚀';
            shouldMove = true;
        } else {
            title = isTimeout ? '⏰ WAKTU HABIS!' : '❌ JAWABAN SALAH!';
            msg = 'Sayang banget, kamu gagal naik tangga. Stay di sini dulu ya. 😢';
        }
    } else {
        if (isCorrect) {
            title = '✅ JAWABAN BENAR!';
            msg = 'Berhasil! Kamu berhasil jinakin ularnya, nggak perlu turun. 😎';
        } else {
            title = isTimeout ? '⏰ WAKTU HABIS!' : '❌ JAWABAN SALAH!';
            msg = 'Waduh, kamu kena gigit ular dan meluncur turun! 📉';
            shouldMove = true;
        }
    }

    showMessage(title, msg, async () => {
        if (shouldMove) {
            player.pos = targetCell;
            updateTokenPositions();
            await new Promise(r => setTimeout(r, 600));
        }
        nextTurn();
    });
}
