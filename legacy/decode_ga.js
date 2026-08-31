const fs = require('fs');
const html = fs.readFileSync('D:/projects/ArcaeaARG/assets/page_source.html.bak', 'utf8');

// Extract the entire GA script block
const gaMatch = html.match(/<script>\s*(var i = b;[\s\S]*?)<\/script>/);
if (!gaMatch) { console.log('No GA script found'); process.exit(1); }

const gaCode = gaMatch[1];
// Eval the whole thing (it's self-contained)
// But we need to stub window and dataLayer
global.window = {};
global.dataLayer = [];
eval(gaCode);

// Now decode all the b(0xNNN) calls
// The IIFE has already rotated the array, so b() should work correctly now
let decoded = gaCode;

// Find all b(0xNNN) and i(0xNNN) calls
const calls = gaCode.match(/\b[bi]\((0x[0-9a-fA-F]+)\)/g) || [];
const uniqueCalls = [...new Set(calls)];
console.log('Unique calls:', uniqueCalls.length);

for (const call of uniqueCalls) {
  const hexMatch = call.match(/0x([0-9a-fA-F]+)/);
  if (!hexMatch) continue;
  const num = parseInt(hexMatch[1], 16);
  try {
    const val = b(num);
    if (typeof val === 'string') {
      console.log(`  ${call} → ${JSON.stringify(val)}`);
      decoded = decoded.split(call).join(JSON.stringify(val));
    }
  } catch(e) {
    console.log(`  ${call} → ERROR: ${e.message}`);
  }
}

console.log('\n=== FULLY DECODED GA SCRIPT ===');
console.log(decoded);

// Also check what gtag was called with
console.log('\n=== gtag calls ===');
console.log('dataLayer contents:', JSON.stringify(global.dataLayer, null, 2));
