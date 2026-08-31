const fs = require('fs');
const code = fs.readFileSync('D:/projects/ArcaeaARG/assets/index.js', 'utf8');

// Debug: show what we're extracting
const iifeEnd = code.indexOf('}));');
console.log('IIFE end index:', iifeEnd);
console.log('IIFE part length:', iifeEnd + 4);
console.log('IIFE last 100 chars:', JSON.stringify(code.substring(iifeEnd - 50, iifeEnd + 4)));

// The issue: the IIFE contains }));  but also nested })); patterns
// Let's find the matching outer close
// The IIFE starts with: const cS=a1;(function(a2,a3){
// We need to find the matching close for (function(
let funcStart = code.indexOf('(function(');
console.log('funcStart:', funcStart);

// Count parens from funcStart
let depth = 0;
let funcEnd = -1;
for (let i = funcStart; i < code.length; i++) {
  if (code[i] === '(') depth++;
  if (code[i] === ')') { depth--; if (depth === 0) { funcEnd = i + 1; break; } }
}
console.log('funcEnd:', funcEnd, 'next chars:', JSON.stringify(code.substring(funcEnd, funcEnd + 10)));

// Now extract just the IIFE call (including the (a0, number) at the end)
const iifePart = code.substring(0, funcEnd + 1); // includes the closing )
// Also include the semicolon
const semiIdx = code.indexOf(';', funcEnd);
const iifeFull = code.substring(0, semiIdx + 1);
console.log('IIFE full last 50:', JSON.stringify(iifeFull.substring(iifeFull.length - 50)));

// Extract a0 and a1 functions
const a0Start = code.indexOf('function a0(');
let braceCount = 0;
let a0EndIdx = -1;
for (let i = a0Start; i < code.length; i++) {
  if (code[i] === '{') braceCount++;
  if (code[i] === '}') { braceCount--; if (braceCount === 0) { a0EndIdx = i + 1; break; } }
}
console.log('a0 from', a0Start, 'to', a0EndIdx);

const a1Start = code.indexOf('function a1(');
braceCount = 0;
let a1EndIdx = -1;
for (let i = a1Start; i < code.length; i++) {
  if (code[i] === '{') braceCount++;
  if (code[i] === '}') { braceCount--; if (braceCount === 0) { a1EndIdx = i + 1; break; } }
}
console.log('a1 from', a1Start, 'to', a1EndIdx);

// Reorder: a0, a1, then IIFE (without const cS=a1; at the start)
const a0Func = code.substring(a0Start, a0EndIdx);
const a1Func = code.substring(a1Start, a1EndIdx);
// Remove the "const cS=a1;" prefix from the IIFE since we'll define cS ourselves
const iifeOnly = iifeFull.replace(/^const\s+cS\s*=\s*a1\s*;/, '');
const obfCode = a0Func + ';' + a1Func + ';' + iifeOnly;

console.log('\nObf code length:', obfCode.length);
console.log('Obf code first 100:', obfCode.substring(0, 100));
console.log('Obf code last 100:', obfCode.substring(obfCode.length - 100));

eval(obfCode);

const cS = a1;

// Decode _a array (8 glyph image hashes)
const _a = [
  cS(0x52f) + '66',
  cS(0x60c) + 'fb',
  cS(0x26a) + '9d',
  cS(0x376) + '6e',
  cS(0x5fa) + '98',
  cS(0x5a3) + 'd4',
  cS(0x539) + '56',
  cS(0x758) + 'b1'
];

console.log('\n=== _a array (8 glyph image hashes) ===');
console.log(JSON.stringify(_a, null, 2));

// ba function components
console.log('\n=== ba function components ===');
console.log('cS(0x407) =', JSON.stringify(cS(0x407)));
console.log('cS(0x3c4) =', JSON.stringify(cS(0x3c4)));

// Full glyph image paths
console.log('\n=== Full glyph image paths ===');
for (let i = 0; i < 8; i++) {
  const path = cS(0x407) + _a[i] + cS(0x3c4);
  console.log(`glyph[${i}]: ${path}`);
}

// Decode many key strings
console.log('\n=== Key decoded strings ===');
for (let k = 0x1f0; k <= 0x8ff; k++) {
  try {
    const v = cS(k);
    if (v && typeof v === 'string' && v.length > 0 && v.length < 200) {
      console.log(`cS(0x${k.toString(16)}) = ${JSON.stringify(v)}`);
    }
  } catch(e) {}
}
