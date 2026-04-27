// ============================================================
// game.js — Entry point & game controller
// Import semua modul, setup event listeners, kick-off initGame()
//
// Dependency tree (tidak ada circular):
//   constants ← state ← elements ← svg ← board ← ui ← quiz ← game
// ============================================================

import { playerColors, boardMap, TOTAL_CELLS } from './constants.js';
import { state }                                from './state.js';
import { btnRoll, btnReset, btnCloseMsg,
         diceEl, tokensContainer, statsContainer,
         msgOverlay }                           from './elements.js';
import { initBoard, updateTokenPositions }      from './board.js';
import { highlightPath }                        from './svg.js';
import { applyTurnUI, showMessage, nextTurn }   from './ui.js';
import { loadQuestions, resetQuestionQueues,
         triggerMathEncounter }                 from './quiz.js';

// ============================================================
// INIT GAME
// ============================================================
async function initGame() {
    tokensContainer.innerHTML = '';
    statsContainer.innerHTML  = '';
    state.players             = [];

    playerColors.forEach((pc, idx) => {
        // Bidak (token)
        const token = document.createElement('div');
        token.className = 'player-token';
        token.style.backgroundColor = pc.hex;
        tokensContainer.appendChild(token);

        // Stat box — dibuat secara programatik (bukan innerHTML)
        const statBox  = document.createElement('div');
        statBox.className   = 'stat-box';
        statBox.style.borderColor = pc.hex;
        statBox.style.color       = pc.hex;

        const label    = document.createElement('span');
        label.className    = 'stat-label';
        label.textContent  = `${pc.id} (${pc.colorName})`;

        const valSpan  = document.createElement('span');
        valSpan.className  = 'stat-value';
        valSpan.textContent = '1';

        statBox.appendChild(label);
        statBox.appendChild(valSpan);
        statsContainer.appendChild(statBox);

        state.players.push({
            id:        idx + 1,
            name:      pc.id,
            colorName: pc.colorName,
            color:     pc.hex,
            pos:       1,
            token,
            ui:        valSpan,   // Referensi langsung ke span — tidak perlu querySelector
            statBox,
        });
    });

    await loadQuestions();
    initBoard();
    applyTurnUI();
}

// ============================================================
// MOVE PLAYER
// ============================================================
async function movePlayer(steps) {
    const myGameId  = state.gameId; // Capture ID — jika berubah = game direset
    const p         = state.players[state.turnIndex];
    const start     = p.pos;
    const target    = start + steps;

    let bounce      = false;
    let finalTarget = target;
    if (target > TOTAL_CELLS) {
        const over  = target - TOTAL_CELLS;
        finalTarget = TOTAL_CELLS - over;
        bounce      = true;
    }

    let current  = start;
    let moveDir  = 1;
    const totalSteps = bounce
        ? (TOTAL_CELLS - start) + (TOTAL_CELLS - finalTarget)
        : steps;

    for (let i = 0; i < totalSteps; i++) {
        if (state.gameId !== myGameId) return; // Game direset saat animasi jalan

        if (current === TOTAL_CELLS) moveDir = -1;
        current += moveDir;
        p.pos = current;
        updateTokenPositions();
        await new Promise(r => setTimeout(r, 300));
    }

    p.pos = finalTarget;
    if (state.gameId !== myGameId) return; // Cek lagi setelah loop

    // Cek menang
    if (p.pos === TOTAL_CELLS) {
        showMessage(
            '🎉 SELAMAT!',
            `<b>${p.name}</b> berhasil mencapai garis akhir dan memenangkan permainan! GGWP! 😎🔥`,
            () => resetGame()
        );
        return;
    }

    // Cek ular / tangga
    if (boardMap[p.pos] !== undefined) {
        triggerMathEncounter(p, boardMap[p.pos]);
    } else {
        nextTurn();
    }
}

// ============================================================
// RESET GAME
// ============================================================
function resetGame() {
    state.gameId++;            // Invalidate semua movePlayer loop yang sedang jalan
    clearInterval(state.timerInterval);
    state.msgCallback = null;

    // Tutup semua overlay
    document.getElementById('quiz-overlay').style.display = 'none';
    msgOverlay.style.display = 'none';

    highlightPath(null);
    resetQuestionQueues();

    state.players.forEach(p => {
        p.pos = 1;
        p.ui.textContent = '1';
    });

    state.turnIndex = 0;
    updateTokenPositions(true); // instant = true — tidak animasi balik ke kotak 1
    applyTurnUI();
}

// ============================================================
// EVENT LISTENERS (semua centralized di sini)
// ============================================================

btnRoll.addEventListener('click', async () => {
    if (state.isMoving) return;
    state.isMoving   = true;
    btnRoll.disabled = true;

    diceEl.classList.add('rolling');
    diceEl.textContent = '🎲';
    await new Promise(r => setTimeout(r, 600));

    const roll = Math.floor(Math.random() * 6) + 1;
    diceEl.classList.remove('rolling');
    diceEl.textContent = roll;

    await movePlayer(roll);
});

btnReset.addEventListener('click', resetGame);

btnCloseMsg.addEventListener('click', () => {
    msgOverlay.style.display = 'none';
    if (state.msgCallback) {
        const cb = state.msgCallback;
        state.msgCallback = null;
        cb();
    }
});

// ============================================================
// START
// ============================================================
initGame();
