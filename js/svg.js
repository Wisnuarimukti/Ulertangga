// ============================================================
// svg.js — Drawing ular & tangga di SVG layer
// Dependencies: state, elements
// ============================================================

import { state }     from './state.js';
import { svgLayer }  from './elements.js';

// --- PUBLIC ---

export function drawSVGConnections(boardMap) {
    svgLayer.innerHTML = '';
    for (const [startStr, endStr] of Object.entries(boardMap)) {
        const start = parseInt(startStr);
        const end   = parseInt(endStr);
        const p1 = state.cellCoordinates[start];
        const p2 = state.cellCoordinates[end];
        if (!p1 || !p2) continue;
        if (end > start) _drawLadder(p1, p2, start);
        else             _drawSnake(p1, p2, start);
    }
}

export function highlightPath(startCell) {
    svgLayer.querySelectorAll('.svg-path').forEach(el => el.classList.remove('active'));
    if (startCell) {
        const el = document.getElementById(`path-${startCell}`);
        if (el) el.classList.add('active');
    }
}

// --- PRIVATE ---

function _makeSVG(tag) {
    return document.createElementNS('http://www.w3.org/2000/svg', tag);
}

function _drawLadder(p1, p2, startCell) {
    const dx = p2.x - p1.x, dy = p2.y - p1.y;
    const angle  = Math.atan2(dy, dx);
    const dist   = Math.hypot(dx, dy);
    const offset = 14;
    const ox = Math.cos(angle + Math.PI / 2) * offset;
    const oy = Math.sin(angle + Math.PI / 2) * offset;

    const group = _makeSVG('g');
    group.setAttribute('id', `path-${startCell}`);
    group.setAttribute('class', 'svg-path');

    // Dua rel
    [1, -1].forEach(sign => {
        const rail = _makeSVG('line');
        rail.setAttribute('x1', p1.x + sign * ox); rail.setAttribute('y1', p1.y + sign * oy);
        rail.setAttribute('x2', p2.x + sign * ox); rail.setAttribute('y2', p2.y + sign * oy);
        rail.setAttribute('stroke', '#b45309');
        rail.setAttribute('stroke-width', '6');
        rail.setAttribute('stroke-linecap', 'round');
        group.appendChild(rail);
    });

    // Anak tangga
    const rungCount = Math.floor(dist / 22);
    for (let i = 1; i <= rungCount; i++) {
        const f = i / (rungCount + 1);
        const cx = p1.x + dx * f, cy = p1.y + dy * f;
        const rung = _makeSVG('line');
        rung.setAttribute('x1', cx + ox); rung.setAttribute('y1', cy + oy);
        rung.setAttribute('x2', cx - ox); rung.setAttribute('y2', cy - oy);
        rung.setAttribute('stroke', '#d97706');
        rung.setAttribute('stroke-width', '4');
        group.appendChild(rung);
    }

    svgLayer.appendChild(group);
}

function _drawSnake(p1, p2, startCell) {
    const dx = p2.x - p1.x, dy = p2.y - p1.y;
    const dist  = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);
    const dir   = (p1.x > p2.x) ? 1 : -1;
    const cx = (p1.x + p2.x) / 2 + Math.cos(angle + Math.PI / 2) * (dist * 0.35 * dir);
    const cy = (p1.y + p2.y) / 2 + Math.sin(angle + Math.PI / 2) * (dist * 0.35 * dir);
    const pathData = `M ${p1.x} ${p1.y} Q ${cx} ${cy} ${p2.x} ${p2.y}`;

    const group = _makeSVG('g');
    group.setAttribute('id', `path-${startCell}`);
    group.setAttribute('class', 'svg-path');

    // Body ular
    const body = _makeSVG('path');
    body.setAttribute('d', pathData);
    body.setAttribute('stroke', '#65a30d');
    body.setAttribute('stroke-width', '14');
    body.setAttribute('fill', 'none');
    body.setAttribute('stroke-linecap', 'round');
    group.appendChild(body);

    // Motif sisik
    const scales = _makeSVG('path');
    scales.setAttribute('d', pathData);
    scales.setAttribute('stroke', '#15803d');
    scales.setAttribute('stroke-width', '8');
    scales.setAttribute('fill', 'none');
    scales.setAttribute('stroke-dasharray', '12 10');
    group.appendChild(scales);

    // Kepala
    const head = _makeSVG('circle');
    head.setAttribute('cx', p1.x); head.setAttribute('cy', p1.y);
    head.setAttribute('r', '10'); head.setAttribute('fill', '#15803d');
    group.appendChild(head);

    // Mata
    const eox = Math.cos(angle + Math.PI / 2) * 4;
    const eoy = Math.sin(angle + Math.PI / 2) * 4;
    [[eox, eoy], [-eox, -eoy]].forEach(([ex, ey]) => {
        const eye = _makeSVG('circle');
        eye.setAttribute('cx', p1.x + ex); eye.setAttribute('cy', p1.y + ey);
        eye.setAttribute('r', '2.5'); eye.setAttribute('fill', 'white');
        group.appendChild(eye);
    });

    svgLayer.appendChild(group);
}
