// ============================================================
// ui.js — Update tampilan & kontrol giliran
// Dependencies: state, elements, svg
// ============================================================

import { state }                                     from './state.js';
import { btnRoll, diceEl, turnIndicator, msgOverlay } from './elements.js';
import { highlightPath }                              from './svg.js';

// --- PUBLIC ---

export function applyTurnUI() {
    const p = state.players[state.turnIndex];

    turnIndicator.textContent = `${p.name} (${p.colorName})`;
    document.documentElement.style.setProperty('--active-player-color', p.color);

    diceEl.textContent = '🎲';
    btnRoll.disabled   = false;
    state.isMoving     = false;

    // Aktifkan box pemain yang gilirannya, redup-kan yang lain
    state.players.forEach((pl, idx) => {
        pl.statBox.classList.toggle('inactive', idx !== state.turnIndex);
    });
}

export function nextTurn() {
    highlightPath(null);
    state.turnIndex = (state.turnIndex + 1) % state.players.length;
    applyTurnUI();
}

export function showMessage(title, body, callback = null) {
    document.getElementById('msg-title').innerHTML = title;
    document.getElementById('msg-body').innerHTML  = body;
    state.msgCallback = callback;
    msgOverlay.style.display = 'flex';
}

export function formatFraction(str) {
    return str.replace(/(\d+)\/(\d+)/g, (_, n, d) =>
        `<span class="frac"><span class="top">${n}</span><span>${d}</span></span>`
    );
}
