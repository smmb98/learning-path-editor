const fs = require('fs');
const path = require('path');

function walk(dir, base, res = []) {
  if (!fs.existsSync(dir)) return res;
  for (const f of fs.readdirSync(dir)) {
    const full = path.join(dir, f);
    const rel = path.join(base, f).replace(/\\/g, '/');
    if (fs.statSync(full).isDirectory()) walk(full, rel, res);
    else res.push(rel);
  }
  return res;
}

// Asset manifest
const files = walk('external_storage/assets', 'assets');
fs.writeFileSync('public/external_storage/asset_manifest.json', JSON.stringify(files));
console.log('ASSETS:', files.length);

// Parse dart dictionary - extract id, text, transliteration, audioPath
function parseDart(fp) {
  const c = fs.readFileSync(fp, 'utf8');
  const r = {};
  // Match each DictionarySymbol block
  const blockRe = /"((?:URDU|ENGLISH)-[\w-]+)"\s*:\s*DictionarySymbol\s*\(([\s\S]*?)\),/g;
  let m;
  while ((m = blockRe.exec(c)) !== null) {
    const id = m[1];
    const block = m[2];
    const text = (block.match(/text\s*:\s*"((?:[^"\\]|\\.)*)"/) || [])[1] || '';
    const trans = (block.match(/transliteration\s*:\s*"((?:[^"\\]|\\.)*)"/) || [])[1] || '';
    const audio = (block.match(/audioPath\s*:\s*"((?:[^"\\]|\\.)*)"/) || [])[1] || '';
    r[id] = { text, transliteration: trans, audioPath: audio };
  }
  return r;
}

const urdu = parseDart('external_storage/urdu_dictionary.dart');
const eng = parseDart('external_storage/english_dictionary.dart');
fs.writeFileSync('public/external_storage/urdu_dictionary.json', JSON.stringify(urdu));
fs.writeFileSync('public/external_storage/english_dictionary.json', JSON.stringify(eng));
console.log('URDU:', Object.keys(urdu).length);
console.log('ENGLISH:', Object.keys(eng).length);
