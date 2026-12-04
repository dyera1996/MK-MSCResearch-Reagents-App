const LS_KEY = 'mkReagentsAppData';
let isEditMode = false;

// Default Data
const DEFAULT_REQ = [
    { cat: 'Stains', item: 'Harris Hematoxylin', qty: '500 mL', purpose: 'Have. Fills 1 jar.' },
    { cat: 'Stains', item: 'OG-6', qty: '500 mL', purpose: 'Have. Fills 1 jar.' },
    { cat: 'Stains', item: 'EA-50', qty: '500 mL', purpose: 'Have. Fills 1 jar.' },
    { cat: 'Stock Chem', item: '100% (Absolute) Ethanol', qty: '4 Liters', purpose: 'Used to make all alcohol grades.' },
    { cat: 'Stock Chem', item: 'Hydrochloric Acid (HCl)', qty: '0.5 mL', purpose: 'To make 10% Acid Alcohol.' },
    { cat: 'Clearing', item: 'Xylene', qty: '500 mL', purpose: 'Fills 1 jar.' },
    { cat: 'Mounting', item: 'DPX Mountant', qty: '30–50 mL', purpose: 'To attach coverslips.' },
    { cat: 'Consumables', item: 'Glass Slides', qty: '250 slides', purpose: '25% margin over target.' },
    { cat: 'Consumables', item: 'Coverslips', qty: '250 coverslips', purpose: 'To match the slides.' },
    { cat: 'Equipment', item: 'Coplin Jars', qty: '21 Jars', purpose: '5 Fix + 11 Stain + 5 Empty.' }
];

const DEFAULT_PREP = [
    { sol: '95% Ethanol', vol: '~600 mL', recipe: 'Mix 570 mL of 100% Ethanol + 30 mL Distilled Water.' },
    { sol: '70% Ethanol', vol: '~500 mL', recipe: 'Mix 350 mL of 100% Ethanol + 150 mL Distilled Water.' },
    { sol: '10% Acid Alcohol', vol: '250 mL', recipe: 'Mix 249.5 mL of 70% Ethanol + 0.5 mL of HCl.' },
    { sol: 'Tap Water', vol: 'As needed', recipe: 'Fill jars directly from the sink tap.' },
    { sol: 'Xylene & 100% Alcohol', vol: 'As needed', recipe: 'Pour directly from the stock bottles into the jars.' }
];

// State
let db = { req: [], prep: [] };

// Initialize
function init() {
    const saved = localStorage.getItem(LS_KEY);
    if (saved) {
        try {
            db = JSON.parse(saved);
        } catch (e) { console.warn('Failed to load data', e); }
    }

    if (!db.req || db.req.length === 0) db.req = JSON.parse(JSON.stringify(DEFAULT_REQ));
    if (!db.prep || db.prep.length === 0) db.prep = JSON.parse(JSON.stringify(DEFAULT_PREP));

    save();
    renderTable('req');
    renderTable('prep');
}

// Save to LocalStorage
function save() {
    localStorage.setItem(LS_KEY, JSON.stringify(db));
}

// Toggle Edit Mode
function toggleEditMode() {
    isEditMode = !isEditMode;
    const btn = document.getElementById('btn-edit-mode');

    if (isEditMode) {
        document.body.classList.add('edit-mode');
        btn.classList.add('active');
        btn.innerText = '✏️ Edit Mode';
    } else {
        document.body.classList.remove('edit-mode');
        btn.classList.remove('active');
        btn.innerText = '🔒 View Mode';
    }

    // Re-render to apply contenteditable state
    renderTable('req');
    renderTable('prep');
}

// Render Table
function renderTable(type) {
    const tbody = document.getElementById(type === 'req' ? 'tbody-req' : 'tbody-prep');
    tbody.innerHTML = '';

    db[type].forEach((row, i) => {
        const tr = document.createElement('tr');
        const editAttr = isEditMode ? 'true' : 'false';

        if (type === 'req') {
            tr.innerHTML = `
                <td contenteditable="${editAttr}" onblur="updateCell('req', ${i}, 'cat', this.innerText)">${row.cat}</td>
                <td contenteditable="${editAttr}" onblur="updateCell('req', ${i}, 'item', this.innerText)"><b>${row.item}</b></td>
                <td contenteditable="${editAttr}" onblur="updateCell('req', ${i}, 'qty', this.innerText)">${row.qty}</td>
                <td contenteditable="${editAttr}" onblur="updateCell('req', ${i}, 'purpose', this.innerText)">${row.purpose}</td>
                <td class="edit-col"><button class="btn-del" onclick="deleteRow('req', ${i})">🗑️</button></td>
            `;
        } else {
            tr.innerHTML = `
                <td contenteditable="${editAttr}" onblur="updateCell('prep', ${i}, 'sol', this.innerText)"><b>${row.sol}</b></td>
                <td contenteditable="${editAttr}" onblur="updateCell('prep', ${i}, 'vol', this.innerText)">${row.vol}</td>
                <td contenteditable="${editAttr}" onblur="updateCell('prep', ${i}, 'recipe', this.innerText)">${row.recipe}</td>
                <td class="edit-col"><button class="btn-del" onclick="deleteRow('prep', ${i})">🗑️</button></td>
            `;
        }
        tbody.appendChild(tr);
    });
}

// Update a specific cell
function updateCell(type, index, field, value) {
    if (value.trim() === '') {
        value = '-';
    }
    db[type][index][field] = value;
    save();
}

// Add a new blank row
function addRow(type) {
    if (type === 'req') {
        db.req.push({ cat: 'New', item: 'New Item', qty: '0', purpose: 'Notes' });
    } else {
        db.prep.push({ sol: 'New Solution', vol: '0 mL', recipe: 'Instructions' });
    }
    save();
    renderTable(type);
}

// Delete a row
function deleteRow(type, index) {
    if (confirm('Remove this row?')) {
        db[type].splice(index, 1);
        save();
        renderTable(type);
    }
}

// Reset a SINGLE table to defaults
function resetTable(type) {
    if (confirm('Reset this table back to the original default values?')) {
        if (type === 'req') {
            db.req = JSON.parse(JSON.stringify(DEFAULT_REQ));
        } else {
            db.prep = JSON.parse(JSON.stringify(DEFAULT_PREP));
        }
        save();
        renderTable(type);
    }
}

// Reset ALL tables to defaults (The Danger Zone button)
function resetAllDefaults() {
    if (!confirm('Are you sure you want to reset ALL tables to their original default values?')) return;
    if (!confirm('This cannot be undone. Are you absolutely sure?')) return;

    db.req = JSON.parse(JSON.stringify(DEFAULT_REQ));
    db.prep = JSON.parse(JSON.stringify(DEFAULT_PREP));

    save();
    renderTable('req');
    renderTable('prep');
    alert('All tables have been reset to defaults.');
}

/* ===================== EXPORT & IMPORT ===================== */

function exportJSON() {
    const now = new Date();
    const stamp = now.toISOString().slice(0, 10);

    // Package the data with metadata just like the main app
    const payload = {
        _schemaVersion: 1,
        _appVersion: '1.0.0',
        _exportedAt: now.toISOString(),
        _summary: {
            reqItems: db.req.length,
            prepItems: db.prep.length
        },
        data: db
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reagents_backup_${stamp}.json`;
    document.body.appendChild(a);
    a.click();

    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 500);
    alert('Backup downloaded successfully!');
}

function importJSON(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = ev => {
        try {
            const parsed = JSON.parse(ev.target.result);
            // Support both new wrapped format and old raw format
            const data = parsed.data ? parsed.data : parsed;

            if (!data.req || !data.prep) throw new Error('Invalid data format');

            let msg = 'This will REPLACE your current lists with the backup file. Continue?';
            if (parsed._exportedAt) {
                msg = `Backup from: ${new Date(parsed._exportedAt).toLocaleString()}\n`;
                msg += `Items: ${parsed._summary?.reqItems || '?'} requirements, ${parsed._summary?.prepItems || '?'} prep\n\n`;
                msg += 'This will REPLACE your current lists. Continue?';
            }

            if (!confirm(msg)) return;

            db.req = data.req;
            db.prep = data.prep;
            save();
            renderTable('req');
            renderTable('prep');
            alert('Backup restored successfully!');

        } catch (err) {
            alert('Invalid backup file. Please ensure it is a JSON file from this app.');
        }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset input so same file can be selected again
}

// Tab switching logic
document.querySelectorAll('#tabs button').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('#tabs button').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));

        btn.classList.add('active');
        document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
    });
});

// Start app
init();