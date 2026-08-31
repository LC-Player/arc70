const fs = require('fs');
const code = fs.readFileSync('D:/projects/ArcaeaARG/assets/index.js.bak', 'utf8');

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

// ====== Step 2: Find aliases precisely ======
// Aliases are declared as: const XX = a1  OR  const XX = cS  (both global and local)
// Chain: if YY = XX and XX is an alias, then YY is also an alias
const aliases = new Set(['cS', 'a1']);

// Multiple passes to catch chains
for (let pass = 0; pass < 5; pass++) {
  const before = aliases.size;
  // Match "const XX = YY" where YY is a known alias
  // Also match "XX = YY" in comma-separated const declarations
  for (const alias of [...aliases]) {
    // Pattern: const XX = alias,  or  const XX = alias;  or  XX = alias,
    // But NOT inside string literals - we'll accept some risk here since the code is regular
    const re = new RegExp(`(?:const\\s+)?(\\w+)\\s*=\\s*${alias}\\s*[,;]`, 'g');
    let m;
    while ((m = re.exec(code)) !== null) {
      if (m[1] !== 'a0' && m[1] !== 'a1' && m[1].length <= 3) {
        // Aliases are short: cS, cP, cQ, km, ko, etc. (1-3 chars typically)
        aliases.add(m[1]);
      }
    }
  }
  if (aliases.size === before) break;
}
console.log(`Found ${aliases.size} aliases:`, [...aliases].sort().join(', '));

// ====== Step 3: Replace all alias(0xNNN) calls with decoded strings ======
let deobfed = code;
let replaceCount = 0;

for (const alias of aliases) {
  if (alias === 'a0' || alias === 'a1') continue;
  const re = new RegExp(`\\b${alias}\\((0x[0-9a-fA-F]+)\\)`, 'g');
  deobfed = deobfed.replace(re, (match, hex) => {
    const num = parseInt(hex, 16);
    try {
      const val = cS(num);
      if (typeof val === 'string') {
        replaceCount++;
        return JSON.stringify(val);
      }
      return match;
    } catch(e) {
      return match;
    }
  });
}
console.log(`Replaced ${replaceCount} string literal calls\n`);

// ====== Step 4: Remove obfuscation infrastructure ======
deobfed = deobfed.replace(/\(function\(a2,\s*a3\)\s*\{[\s\S]*?\}\s*\)\s*\(\s*a0\s*,\s*[^)]+\)\s*;?/, '');
deobfed = deobfed.replace(/function a0\(\)\s*\{[\s\S]*?return a0\(\);\s*\}/, '');
deobfed = deobfed.replace(/function a1\([\s\S]*?return[^}]*?\}\s*\}/, '');
deobfed = deobfed.replace(/const\s+cS\s*=\s*a1\s*;/, '');

// Remove alias declarations
for (const alias of aliases) {
  if (alias === 'a0' || alias === 'a1' || alias === 'cS') continue;
  deobfed = deobfed.replace(new RegExp(`const\\s+${alias}\\s*=\\s*(?:a1|cS)\\s*,\\s*`, 'g'), '');
  deobfed = deobfed.replace(new RegExp(`const\\s+${alias}\\s*=\\s*(?:a1|cS)\\s*;`, 'g'), ';');
  deobfed = deobfed.replace(new RegExp(`\\s${alias}\\s*=\\s*(?:a1|cS)\\s*,`, 'g'), '');
  deobfed = deobfed.replace(new RegExp(`\\s${alias}\\s*=\\s*(?:a1|cS)\\s*;`, 'g'), ';');
}

// Clean up
deobfed = deobfed.replace(/\n\s*\n\s*\n/g, '\n\n');
deobfed = deobfed.trim();

fs.writeFileSync('D:/projects/ArcaeaARG/assets/index_deobfed.js', deobfed);
console.log(`Deobfuscated JS: ${deobfed.length} chars → index_deobfed.js`);

// ====== Step 5: Decode the inline HTML GA script ======
const htmlCode = fs.readFileSync('D:/projects/ArcaeaARG/assets/page_source.html.bak', 'utf8');
const aFuncMatch = htmlCode.match(/function a\(\)\s*\{[\s\S]*?return a\(\);\s*\}/);
const bFuncMatch = htmlCode.match(/function b\([\s\S]*?return[^}]*\}\s*\}/);

if (aFuncMatch && bFuncMatch) {
  eval(aFuncMatch[0] + ';' + bFuncMatch[0]);
  const iifeMatch = htmlCode.match(/\(function\s*\(c,\s*d\)\s*\{[\s\S]*?\}\s*\)\s*\(\s*a\s*,\s*[^)]+\)/);
  if (iifeMatch) eval(iifeMatch[0]);

  const gaScriptMatch = htmlCode.match(/<script>\s*(var i = b;[\s\S]*?)<\/script>/);
  if (gaScriptMatch) {
    let gaCode = gaScriptMatch[1];
    for (const fn of ['b', 'i', 'h']) {
      gaCode = gaCode.replace(new RegExp(`\\b${fn}\\((0x[0-9a-fA-F]+)\\)`, 'g'), (m, hex) => {
        try { return JSON.stringify(b(parseInt(hex, 16))); } catch(e) { return m; }
      });
    }
    fs.writeFileSync('D:/projects/ArcaeaARG/assets/ga_deobfed.js', gaCode);
    console.log(`\n=== DECODED GA SCRIPT ===`);
    console.log(gaCode);
  }
}
