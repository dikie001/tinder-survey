// The exact curl data from your command
const curlDataRaw = String.raw`*\u008e\u0001\n\u001c\n\u001aomondidickens255@gmail.com\u0012\u0006359863\u001af\ndeyJhbGciOiJIUzI1NiJ9.b21vbmRpZGlja2VuczI1NUBnbWFpbC5jb20.7MR7cNs89exxAyKG6BLETEoo3nycsqhLitdV2mjj4gw`;

// The curl command uses $'...' which means it processes escape sequences
// \u008e means Unicode character U+008E (which is 0x8E)
const processed = curlDataRaw
  .replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
  .replace(/\\n/g, '\n');

const bytes = Buffer.from(processed, 'utf8');
console.log('Processed curl data:');
console.log('Length:', bytes.length);
console.log('First 20 bytes (hex):', bytes.slice(0, 20).toString('hex'));
console.log('');

console.log('Comparison:');
console.log('From curl:     ', bytes.toString('hex'));
const realPayload = "2ac28e010a1c0a1a6f6d6f6e64696469636b656e7332353540676d61696c2e636f6d12063335393836331a660a6465794a68624763696f694a49557a49314e694a392e62323176626d52705a476c6a61325675637a49314e55426e625746706243356a6232302e374d5237634e73383965787841794b4736424c4554456f6f336e79637371684c69746456326d6a6a346777";
console.log('Real (hex):    ', realPayload);
console.log('Match?:', bytes.toString('hex') === realPayload);
