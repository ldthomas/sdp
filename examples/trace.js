import { sdpParser } from '../dist/SdpParser.js';
// from node app
// import { sdpParser } from '@ldthomas/sdp';

// NOTEs:
// 1.) Run this example with with 'node examples/trace.js | less'
// 2.) Examination of the trace reveals that the 'nettype' rule succeeds capturing 'IN'
//     but then the 'origin-field' rule fails on the following invalid character, 0xFF
// 3.) Also note that the error emits a fatal event which thows an exception and stops the parser
// 4.) result.error displays the exception message and trace.
const input = `v=0
o=jdoe 3724394400 3724394405 IN\xFF IP4 198.51.100.1
s=trace session
t=0 0
`;
const result = sdpParser(input, { trace: true });
const description = `Display a trace of the parse tree.
Trace generates a LOT of output to the console.
Suggested execution: "node examples/trace.js | less"
or an alternative means of casually examining the console output.
Find the "nettype" node. Note that it successfully matches 'IN'
but that the parser then immediately fails attempting to parse
the character 0xFF.
`;
console.log('\nDESCRIPTION');
console.log(description);
console.log('\nINPUT');
console.log(input);
console.log('\nSDP PARSER RESULT');
console.dir(result, { depth: null });
