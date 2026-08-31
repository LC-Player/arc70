const fs = require('fs');
const code = fs.readFileSync('D:/projects/ArcaeaARG/assets/index.js', 'utf8');

// ====== Step 1: Extract and eval obfuscation infrastructure ======
const a0Start = code.indexOf('function a0(');
let braceCount = 0, a0EndIdx = -1;
for (let i = a0Start; i < code.length; i++) {
  if (code[i] === '{') braceCount++;
  if (code[i] === '}') { braceCount--; if (braceCount === 0) { a0EndIdx = i + 1; break; } }
}
const a1Start = code.indexOf('function a1(');
braceCount = 0; let a1EndIdx = -1;
for (let i = a1Start; i < code.length; i++) {
  if (code[i] === '{') braceCount++;
  if (code[i] === '}') { braceCount--; if (braceCount === 0) { a1EndIdx = i + 1; break; } }
}
const funcStart = code.indexOf('(function(');
let depth = 0, funcEnd = -1;
for (let i = funcStart; i < code.length; i++) {
  if (code[i] === '(') depth++;
  if (code[i] === ')') { depth--; if (depth === 0) { funcEnd = i + 1; break; } }
}
const semiIdx = code.indexOf(';', funcEnd);

const a0Func = code.substring(a0Start, a0EndIdx);
const a1Func = code.substring(a1Start, a1EndIdx);
const iifeOnly = code.substring(0, semiIdx + 1).replace(/^const\s+cS\s*=\s*a1\s*;/, '');
eval(a0Func + ';' + a1Func + ';' + iifeOnly);
const cS = a1;

// ====== Step 2: Extract and eval the logic section ======
// The logic section is between "var ga = ha()" and "var ka"
const logicStart = code.indexOf('var ga = ha()');
const logicEnd = code.indexOf('var ka', logicStart);
let logicCode = code.substring(logicStart, logicEnd);

// We need to stub out: ha() (returns motion animation function), ga, Image, Promise
// ga = ha() returns the animate function, used in Ea but not in our key functions
// We only need: _a, va, ya, ba, wa, Ta, Sa, Ca, Da

// Stub for ga (used by Ea but we don't need Ea)
global.ga = () => ({ then: () => ({ then: () => {} }) });
global.Image = class { 
  set onload(v) {} set onerror(v) {} set src(v) {} 
};
global.document = {
  querySelectorAll: () => [],
  getElementById: () => ({ src: '' }),
};
global.URL = URL;
global.setInterval = () => 0;

// Replace cS with a1 in the logic code (since cS is already defined)
// The logic code references cS, ga, ha, Image, Promise, document, URL, setInterval
// ga and ha are not needed for our purposes
// Let's eval the logic section
try {
  eval(logicCode);
  console.log('✓ Logic section loaded successfully');
} catch(e) {
  console.log('✗ Logic section error:', e.message);
  // Try extracting just the functions we need
}

// ====== Step 3: Test the functions ======
console.log('\n========= COUNTDOWN ANALYSIS =========');

// _a array
console.log('\n_a (8 glyph hashes):', JSON.stringify(_a));

// va - modular inverse
console.log('\nva (modular inverse):');
for (let i = 0; i < 8; i++) {
  console.log(`  va(${i}, 8) = ${va(i, 8)}`);
}

// ya - index mapping
console.log('\nya (digit → _a index):');
for (let i = 0; i < 8; i++) {
  console.log(`  ya(${i}) = ${ya(i)} → ${ba(i)}`);
}

// wa - octal conversion
console.log('\nwa (number → octal string parsed as decimal):');
for (let i = 0; i < 20; i++) {
  console.log(`  wa(${i}) = ${wa(i)}`);
}
console.log(`  wa(100) = ${wa(100)}`);
console.log(`  wa(1000) = ${wa(1000)}`);
console.log(`  wa(1000000) = ${wa(1000000)}`);

// Sa - hash function
console.log('\nSa (hash function):');

// Ca collects data-asset-id from HTML elements
// From HTML, the asset IDs are:
// d655bc64 (all 8 glyphs), 556ca353 (eye icon), 
// a95ef0fe, dbf6fe4a, aeba975c, 17618b0c (4 glow images),
// 22c573d3 (text)
const assetIds = ['d655bc64', '556ca353', 'a95ef0fe', 'dbf6fe4a', 'aeba975c', '17618b0c', '22c573d3'];

// Ca does: Sa(...new Set([...querySelectorAll('[data-asset-id]')].map(a => a.dataset.assetId ?? '')))
// So it deduplicates and passes unique asset IDs to Sa
const uniqueAssetIds = [...new Set(assetIds)];
console.log('  Unique asset IDs:', uniqueAssetIds);
console.log('  Count:', uniqueAssetIds.length);

const hashVal = Sa(...uniqueAssetIds);
console.log('  Sa(...assetIds) =', hashVal);
console.log('  Hash as hex: 0x' + (hashVal >>> 0).toString(16));

// Also try with just the glyph asset ID
console.log('  Sa("d655bc64") =', Sa('d655bc64'));

// Ta - time to octal digits
console.log('\nTa (time → octal digits):');
const now = Date.now();
console.log('  Date.now() =', now, '(' + new Date(now).toISOString() + ')');
console.log('  Hash value =', hashVal);

const digits = Ta(now, hashVal);
console.log('  Ta(now, hash) =', JSON.stringify(digits));
console.log('  Length:', digits.length);

// What images are displayed
console.log('\n  Current glyph display:');
digits.forEach((digit, i) => {
  console.log(`    i${i+1}: digit=${digit} → ${ba(digit)}`);
});

// Compute the target timestamp
// Ta computes: wa(Math.max(0, Math.floor(hashVal - timestamp/1000)))
// So: remaining_seconds = hashVal - Math.floor(timestamp/1000)
const currentSeconds = Math.floor(now / 1000);
const remainingSeconds = hashVal - currentSeconds;
console.log('\n  Current seconds:', currentSeconds);
console.log('  Remaining seconds:', remainingSeconds);
console.log('  Remaining as octal:', wa(Math.max(0, remainingSeconds)));

// Target timestamp
const targetMs = hashVal * 1000;
const targetDate = new Date(targetMs);
console.log('\n  TARGET TIMESTAMP:', hashVal, 'seconds');
console.log('  TARGET DATE (UTC):', targetDate.toISOString());
console.log('  TARGET DATE (local):', targetDate.toString());

// Time remaining
if (remainingSeconds > 0) {
  const days = Math.floor(remainingSeconds / 86400);
  const hours = Math.floor((remainingSeconds % 86400) / 3600);
  const mins = Math.floor((remainingSeconds % 3600) / 60);
  const secs = remainingSeconds % 60;
  console.log(`\n  TIME REMAINING: ${days} days, ${hours} hours, ${mins} minutes, ${secs} seconds`);
} else {
  console.log('\n  COUNTDOWN EXPIRED', Math.abs(remainingSeconds), 'seconds ago');
}

// Verify: check at the target time
console.log('\n  Verification - at target time:');
const atTarget = Ta(hashVal * 1000, hashVal);
console.log('  Ta(target, hash) =', JSON.stringify(atTarget), '(should be all zeros)');

// Check a bit before target
console.log('  At target-1s:', JSON.stringify(Ta((hashVal - 1) * 1000, hashVal)));
console.log('  At target+1s:', JSON.stringify(Ta((hashVal + 1) * 1000, hashVal)));

// Update interval
// Oa sets interval to: 0xfc0 + 0x8ba + -0x1492 = 4032 + 2234 - 5266 = 1000 ms
console.log('\n  Update interval: 1000ms (1 second)');

// Glyph mapping (digit → image)
console.log('\n  === GLYPH MAPPING TABLE ===');
console.log('  Digit | _a Index | Image File');
console.log('  ------+----------+------------------');
for (let i = 0; i < 8; i++) {
  console.log(`  ${i}     | ${ya(i)}        | ${ba(i)}`);
}
