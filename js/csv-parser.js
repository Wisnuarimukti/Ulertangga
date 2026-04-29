// ============================================================
// csv-parser.js — Parse CSV soal & convert JSON→CSV
// Tidak ada dependency ke modul lain.
// ============================================================

import { boardMap } from './constants.js';

// Set kotak valid dari boardMap
const VALID_CELLS = new Set(Object.keys(boardMap).map(Number));

// --- PUBLIC ---

/**
 * Parse CSV text ke format question bank (sama seperti questions.json).
 * @param {string} csvText — isi file CSV
 * @returns {{ success: boolean, data: Object|null, errors: string[] }}
 */
export function parseCSV(csvText) {
    const errors = [];
    const lines  = csvText
        .split(/\r?\n/)
        .map(l => l.trim())
        .filter(l => l.length > 0);

    if (lines.length < 2) {
        return { success: false, data: null, errors: ['File CSV kosong atau hanya punya header.'] };
    }

    // Validasi header (case-insensitive)
    const header = lines[0].toLowerCase();
    const expectedHeader = 'cell,question,option1,option2,option3,option4,correct,timer';
    if (header !== expectedHeader) {
        errors.push(`Header tidak sesuai. Diharapkan: ${expectedHeader}`);
        // Coba lanjut parse jika kolomnya tetap 8
    }

    const data = {};
    const startIdx = (header === expectedHeader) ? 1 : 0;

    for (let i = startIdx; i < lines.length; i++) {
        const lineNum = i + 1;
        const cols    = _splitCSVLine(lines[i]);

        if (cols.length !== 8) {
            errors.push(`Baris ${lineNum}: harus 8 kolom, ditemukan ${cols.length}.`);
            continue;
        }

        const [cellStr, question, opt1, opt2, opt3, opt4, correctStr, timerStr] = cols;
        const cell    = parseInt(cellStr, 10);
        const correct = parseInt(correctStr, 10);
        const timer   = parseInt(timerStr, 10);

        // Validasi cell
        if (isNaN(cell) || !VALID_CELLS.has(cell)) {
            errors.push(`Baris ${lineNum}: kotak "${cellStr}" tidak valid.`);
            continue;
        }

        // Validasi correct index
        if (isNaN(correct) || correct < 0 || correct > 3) {
            errors.push(`Baris ${lineNum}: correct harus 0–3, ditemukan "${correctStr}".`);
            continue;
        }

        // Validasi timer
        if (isNaN(timer) || timer <= 0) {
            errors.push(`Baris ${lineNum}: timer harus > 0, ditemukan "${timerStr}".`);
            continue;
        }

        // Validasi question & options tidak kosong
        if (!question.trim()) {
            errors.push(`Baris ${lineNum}: question kosong.`);
            continue;
        }

        const options = [opt1, opt2, opt3, opt4];
        if (options.some(o => !o.trim())) {
            errors.push(`Baris ${lineNum}: semua option harus diisi.`);
            continue;
        }

        if (!data[cell]) data[cell] = [];
        data[cell].push({ question: question.trim(), options, correct, timer });
    }

    // Cek apakah semua 20 kotak punya minimal 1 soal
    const missingCells = [];
    for (const cell of VALID_CELLS) {
        if (!data[cell] || data[cell].length === 0) {
            missingCells.push(cell);
        }
    }

    if (missingCells.length > 0) {
        errors.push(`Kotak berikut tidak punya soal: ${missingCells.join(', ')}`);
    }

    const success = missingCells.length === 0;
    return { success, data: success ? data : null, errors };
}

/**
 * Convert question bank JSON ke CSV string (untuk download template).
 * @param {Object} jsonData — data dari questions.json
 * @returns {string} CSV text
 */
export function jsonToCSV(jsonData) {
    const rows = ['cell,question,option1,option2,option3,option4,correct,timer'];

    // Sort by cell number
    const sortedCells = Object.keys(jsonData)
        .map(Number)
        .sort((a, b) => a - b);

    for (const cell of sortedCells) {
        for (const q of jsonData[cell]) {
            const row = [
                cell,
                _escapeCSV(q.question),
                ...q.options.map(o => _escapeCSV(o)),
                q.correct,
                q.timer,
            ].join(',');
            rows.push(row);
        }
    }

    return rows.join('\n');
}

// --- PRIVATE ---

/**
 * Split satu baris CSV — handle quoted fields (kalau ada koma di value).
 */
function _splitCSVLine(line) {
    const result = [];
    let current  = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
            inQuotes = !inQuotes;
        } else if (ch === ',' && !inQuotes) {
            result.push(current.trim());
            current = '';
        } else {
            current += ch;
        }
    }
    result.push(current.trim());
    return result;
}

/**
 * Escape value untuk CSV — wrap in quotes jika ada koma atau spasi.
 */
function _escapeCSV(value) {
    if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
        return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
}
