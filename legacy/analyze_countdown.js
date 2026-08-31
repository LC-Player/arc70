const fs = require('fs');
const code = fs.readFileSync('D:/projects/ArcaeaARG/assets/index.js.bak', 'utf8');

// ====== Extract and eval obfuscation ======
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

// ====== Extract and eval the logic section ======
const logicStart = code.indexOf('var ga = ha()');
const logicEnd = code.indexOf('var ka', logicStart);
let logicCode = code.substring(logicStart, logicEnd);

// Stub browser APIs and motion library
global.Image = class { set onload(v) {} set onerror(v) {} set src(v) {} };
global.document = {
  querySelectorAll: () => [],
  getElementById: () => ({ src: '' }),
};
global.URL = URL;
global.setInterval = () => 0;

// ha() returns the animate function from the motion library
// We just need a stub that returns a thenable
global.ha = () => () => ({ then: () => ({ then: () => {} }) });

eval(logicCode);

// ====== Compute the hash and target timestamp ======
// Asset IDs from HTML (all data-asset-id values)
const assetIds = ['d655bc64', '556ca353', 'a95ef0fe', 'dbf6fe4a', 'aeba975c', '17618b0c', '22c573d3'];
console.log('Asset IDs:', assetIds);

// Ca() does: Sa(...new Set([...querySelectorAll('[data-asset-id]')].map(a => a.dataset.assetId ?? '')))
const hashVal = Sa(...new Set(assetIds));
console.log('Hash value (Sa):', hashVal);
console.log('Hash as unsigned 32-bit:', hashVal >>> 0);
console.log('Hash as hex:', '0x' + (hashVal >>> 0).toString(16));

// Target timestamp
const targetMs = hashVal * 1000;
const targetDate = new Date(targetMs);
console.log('\nTarget timestamp:', hashVal, 'seconds =', targetMs, 'ms');
console.log('Target date (UTC):', targetDate.toISOString());
console.log('Target date (UTC):', targetDate.toUTCString());

// User said: 2026年8月27日8:00:00
const userTarget = Date.parse('2026-08-27T08:00:00Z');
console.log('\nUser-specified target:', userTarget, 'ms =', userTarget/1000, 'seconds');
console.log('User target date (UTC):', new Date(userTarget).toUTCString());

// Check if they match
console.log('\nHash matches user target?', hashVal === userTarget/1000 ? 'YES' : 'NO');
if (hashVal !== userTarget/1000) {
  console.log('Difference:', hashVal - userTarget/1000, 'seconds');
}

// Verify at target time
const atTarget = Ta(targetMs, hashVal);
console.log('\nTa(target, hash) =', JSON.stringify(atTarget), '(should be [0,0,0,0,0,0,0,0])');

// Check 1 second before
const beforeTarget = Ta(targetMs - 1000, hashVal);
console.log('Ta(target-1s, hash) =', JSON.stringify(beforeTarget));

// Current countdown display
const now = Date.now();
const currentDigits = Ta(now, hashVal);
console.log('\nCurrent time:', new Date(now).toISOString());
console.log('Current digits:', JSON.stringify(currentDigits));
console.log('Current glyph images:', currentDigits.map((d, i) => `i${i+1}: ${ba(d)}`).join('\n  '));

// Time remaining
const remainingSec = Math.max(0, hashVal - Math.floor(now / 1000));
const days = Math.floor(remainingSec / 86400);
const hours = Math.floor((remainingSec % 86400) / 3600);
const mins = Math.floor((remainingSec % 3600) / 60);
const secs = remainingSec % 60;
console.log(`\nTime remaining: ${days}d ${hours}h ${mins}m ${secs}s`);

// ====== Analyze the _a array and ya mapping ======
console.log('\n\n========= GLYPH MAPPING =========');
console.log('Digit → ya() → _a[] → image');
for (let i = 0; i < 8; i++) {
  const yi = ya(i);
  console.log(`  ${i} → _a[${yi}] = ${_a[yi]} → /img/${_a[yi]}.png`);
}

// ====== Check what happens at zero ======
console.log('\n\n========= AT ZERO (countdown end) =========');
console.log('All digits = 0');
console.log('All images = /img/' + _a[ya(0)] + '.png');
console.log('ba(0) =', ba(0));

// ====== Check the va function ======
console.log('\n\n========= VA (modular inverse) =========');
// va computes modular inverse of a3 mod a4
// ya calls va(0x27*-0x27 + -0xbb7 + 0x11ad, 0xa*-0xef + -0x1*0xb3 + 0xa11)
// Let's compute those constants
const c1 = 0x27 * -0x27 + -0xbb7 + 0x11ad;
const c2 = 0xa * -0xef + -0x1 * 0xb3 + 0xa11;
console.log(`va constants: va(${c1}, ${c2})`);
console.log(`va(${c1}, ${c2}) = ${va(c1, c2)}`);

// ya formula: ((a2 - offset) * va_result + addend) % modulus
// Let's trace through
const offset = -0x5ff + -0xa87 + -0x33 * -0x53;
const addend = 0xef * 0x1b + 0x2088 + -0xbb * 0x4f;
const modulus = -0xe13 * 0x1 + -0x7 * -0x29a + -0x41b;
console.log(`ya formula: ((a2 - ${offset}) * ${va(c1, c2)} + ${addend}) % ${modulus}`);

for (let i = 0; i < 8; i++) {
  const result = ((i - offset) * va(c1, c2) + addend) % modulus;
  console.log(`  ya(${i}) = ((${i} - ${offset}) * ${va(c1, c2)} + ${addend}) % ${modulus} = ${result}`);
}

// ====== Check the Ta function in detail ======
console.log('\n\n========= TA FUNCTION DETAILS =========');
// Ta(a2, a3) = wa(Math.max(0, Math.floor(a3 - a2/1000))).toString().split('')
// Pad to 8 digits, take last 8, map to parseInt
// a2 = timestamp (ms), a3 = hash (seconds)
// So: remaining_seconds = hash - floor(timestamp_ms / 1000)
// wa converts to octal string

console.log('wa(0) =', wa(0));
console.log('wa(1) =', wa(1));
console.log('wa(7) =', wa(7));
console.log('wa(8) =', wa(8));
console.log('wa(64) =', wa(64));
console.log('wa(511) =', wa(511));
console.log('wa(512) =', wa(512));

// Max 8-digit octal = 07777777 = 2097151
console.log('Max 8-digit octal value:', parseInt('77777777', 8));
console.log('That is', parseInt('77777777', 8) / 86400, 'days');

// So the countdown can count down from max 2097151 seconds = ~24.27 days
// Target is Aug 27, 2026 08:00:00 UTC
// Current time is ~Aug 19, 2026
// Difference is about 8 days = 691200 seconds
// In octal: wa(691200) = ?
console.log('\nwa(691200) =', wa(691200), '(~8 days in octal)');
console.log('Current remaining:', remainingSec, 'seconds');
console.log('wa(remaining) =', wa(remainingSec));
