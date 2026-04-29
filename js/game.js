// ============================================================
// game.js — Entry point & game controller
// Import semua modul, setup event listeners, kick-off initGame()
//
// Dependency tree (tidak ada circular):
//   constants ← state ← elements ← svg ← board ← ui ← quiz ← game
//                                                csv-parser ←↗
// ============================================================

import { playerColors, boardMap, TOTAL_CELLS } from './constants.js';
import { state }                                from './state.js';
import { btnRoll, btnReset, btnCloseMsg,
         diceEl, tokensContainer, statsContainer,
         msgOverlay, setupOverlay, gameWrapper,
         uploadZone, csvInput, uploadStatus,
         btnDownloadTpl, btnStartCustom,
         btnStartDefault }                     from './elements.js';
import { initBoard, updateTokenPositions }      from './board.js';
import { highlightPath }                        from './svg.js';
import { applyTurnUI, showMessage, nextTurn }   from './ui.js';
import { loadQuestions, resetQuestionQueues,
         triggerMathEncounter }                 from './quiz.js';
import { parseCSV, jsonToCSV }                 from './csv-parser.js';

// Parsed custom data dari CSV (null = pakai default)
let pendingCustomData = null;

// ============================================================
// SETUP SCREEN
// ============================================================

// --- Download Template ---
btnDownloadTpl.addEventListener('click', async () => {
    btnDownloadTpl.disabled = true;
    btnDownloadTpl.textContent = '⏳ Memproses...';

    try {
        const res  = await fetch('data/questions.json');
        const json = await res.json();
        const csv  = jsonToCSV(json);

        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url  = URL.createObjectURL(blob);
        const a    = document.createElement('a');
        a.href     = url;
        a.download = 'template_soal.csv';
        a.click();
        URL.revokeObjectURL(url);
    } catch (e) {
        console.error('Gagal download template:', e);
    }

    btnDownloadTpl.disabled = false;
    btnDownloadTpl.textContent = '📥 Download Template CSV';
});

// --- Upload Zone: Click ---
uploadZone.addEventListener('click', () => csvInput.click());

// --- Upload Zone: Drag & Drop ---
uploadZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadZone.classList.add('drag-over');
});
uploadZone.addEventListener('dragleave', () => {
    uploadZone.classList.remove('drag-over');
});
uploadZone.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadZone.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (file) _processCSVFile(file);
});

// --- File Input change ---
csvInput.addEventListener('change', () => {
    const file = csvInput.files[0];
    if (file) _processCSVFile(file);
});

// --- Process CSV File ---
function _processCSVFile(file) {
    if (!file.name.endsWith('.csv')) {
        _setUploadStatus('error', '❌ File harus berformat .csv');
        return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
        const result = parseCSV(e.target.result);

        if (result.success) {
            pendingCustomData = result.data;

            // Hitung total soal
            let totalQ = 0;
            for (const arr of Object.values(result.data)) totalQ += arr.length;

            _setUploadStatus('success',
                `✅ <b>${file.name}</b> — ${totalQ} soal berhasil dimuat!`
            );
            btnStartCustom.disabled = false;
        } else {
            pendingCustomData = null;
            btnStartCustom.disabled = true;

            const errMsg = result.errors.slice(0, 5).join('<br>');
            const moreCount = result.errors.length > 5
                ? `<br>...dan ${result.errors.length - 5} error lainnya.`
                : '';
            _setUploadStatus('error',
                `⚠️ CSV tidak valid:<br>${errMsg}${moreCount}`
            );
        }
    };
    reader.readAsText(file);
}

function _setUploadStatus(type, html) {
    uploadStatus.innerHTML   = html;
    uploadStatus.className   = `upload-status ${type}`;
    uploadStatus.style.display = 'block';
}

// --- Start Buttons ---
btnStartDefault.addEventListener('click', () => _startGame(null));
btnStartCustom.addEventListener('click', () => _startGame(pendingCustomData));

async function _startGame(customData) {
    setupOverlay.style.display = 'none';
    gameWrapper.style.display  = 'flex';
    await initGame(customData);
}

// ============================================================
// INIT GAME
// ============================================================
async function initGame(customData = null) {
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

    await loadQuestions(customData);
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
// START — Tampilkan setup screen, game dimulai setelah user pilih
// ============================================================
// Setup overlay sudah visible by default (di HTML).
// Game wrapper di-hide sampai user klik start.
