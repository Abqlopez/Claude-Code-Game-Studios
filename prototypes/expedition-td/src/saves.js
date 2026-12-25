// PROTOTYPE - NOT FOR PRODUCTION
// Save slots and export. The game keeps autosaving the current journey; a slot is a copy you keep.
const SLOTS = 5, slotKey = n => `expedition-td-slot-${n}`;
const readSave = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
function writeSave(k, s) { try { s === null ? localStorage.removeItem(k) : localStorage.setItem(k, s); return true; } catch (e) { return false; } }
function useSave(s) { // make this text the current journey; false if it is not a save
  let d; try { d = JSON.parse(s); } catch (e) { return false; }
  if (!d || !Array.isArray(d.roster) || !Array.isArray(d.path) || !d.loadout || !NODE(d.node)) return false;
  if (!d.roster.every(r => PEOPLE[r.pid])) return false;
  J = d; Object.assign(loadout, J.loadout); saveJ(); confirmNew = false; scene = 'journey'; return true;
}
const slotInfo = n => { try { const d = JSON.parse(readSave(slotKey(n))); return T.slot_info(d.won, d.fought, d.crowns || 0); } catch (e) { return T.slot_empty; } };
function exportSave(s) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([s], { type: 'application/json' })); a.download = 'expedition-td-save.json'; a.click();
}
function importSave(done) {
  const i = document.createElement('input'); i.type = 'file'; i.accept = '.json';
  i.onchange = () => i.files[0].text().then(s => done(useSave(s))); i.click();
}
