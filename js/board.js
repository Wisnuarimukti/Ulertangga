// ============================================================
// board.js — Inisialisasi papan & posisi bidak
// Dependencies: constants, state, elements, svg
// ============================================================

import { TOTAL_CELLS, BOARD_SIZE, boardMap } from './constants.js';
import { state }                              from './state.js';
import { boardEl, tokensContainer, boardContainer } from './elements.js';
import { drawSVGConnections }                 from './svg.js';

// --- PUBLIC ---

export function initBoard() {
    boardEl.innerHTML = '';

    for (let r = BOARD_SIZE - 1; r >= 0; r--) {
        for (let c = 0; c < BOARD_SIZE; c++) {
            const cellNum = (r % 2 === 0)
                ? (r * BOARD_SIZE) + c + 1
                : (r * BOARD_SIZE) + (BOARD_SIZE - c);

            const cell = document.createElement('div');
            cell.className  = 'cell';
            cell.id         = `cell-${cellNum}`;
            cell.textContent = cellNum;

            if (cellNum === 1)           cell.classList.add('start');
            if (cellNum === TOTAL_CELLS) cell.classList.add('finish');

            if (boardMap[cellNum] !== undefined) {
                cell.classList.add(boardMap[cellNum] > cellNum ? 'ladder' : 'snake');
            }

            boardEl.appendChild(cell);
        }
    }

    // ResizeObserver lebih reliable dari setTimeout untuk pengukuran pertama
    const ro = new ResizeObserver(() => {
        calculateCoordinates();
        ro.disconnect();
    });
    ro.observe(boardEl);

    // Cleanup listener lama sebelum pasang baru (hindari duplikat)
    if (state.resizeHandler) window.removeEventListener('resize', state.resizeHandler);
    state.resizeHandler = () => calculateCoordinates();
    window.addEventListener('resize', state.resizeHandler);
}

export function calculateCoordinates() {
    const containerRect = boardContainer.getBoundingClientRect();
    const style         = getComputedStyle(boardContainer);
    const borderLeft    = parseFloat(style.borderLeftWidth) || 0;
    const borderTop     = parseFloat(style.borderTopWidth)  || 0;

    for (let i = 1; i <= TOTAL_CELLS; i++) {
        const cell = document.getElementById(`cell-${i}`);
        if (!cell) continue;
        const rect = cell.getBoundingClientRect();
        // Kompensasi borderWidth: getBoundingClientRect() = border-box,
        // tapi position:absolute diukur dari padding edge
        state.cellCoordinates[i] = {
            x: (rect.left - containerRect.left) - borderLeft + (rect.width  / 2),
            y: (rect.top  - containerRect.top)  - borderTop  + (rect.height / 2),
        };
    }

    drawSVGConnections(boardMap);
    updateTokenPositions(true);
}

export function updateTokenPositions(instant = false) {
    // Build position map O(n) — menghindari O(n²) dengan filter per player
    const posMap = {};
    state.players.forEach(p => {
        if (!posMap[p.pos]) posMap[p.pos] = [];
        posMap[p.pos].push(p);
    });

    const cell1  = document.getElementById('cell-1');
    const radius = (cell1 ? cell1.offsetWidth : 30) * 0.2;

    state.players.forEach(p => {
        const coords = state.cellCoordinates[p.pos];
        if (!coords) return;

        p.token.style.transition = instant
            ? 'none'
            : 'all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)';

        let offsetX = 0, offsetY = 0;
        const playersOnCell = posMap[p.pos];
        if (playersOnCell.length > 1 && p.pos !== 1 && p.pos !== TOTAL_CELLS) {
            const pIdx  = playersOnCell.indexOf(p);
            const angle = (pIdx / playersOnCell.length) * Math.PI * 2;
            offsetX = Math.cos(angle) * radius;
            offsetY = Math.sin(angle) * radius;
        }

        p.token.style.left = `${coords.x + offsetX}px`;
        p.token.style.top  = `${coords.y + offsetY}px`;
        p.ui.textContent   = p.pos;
    });
}
