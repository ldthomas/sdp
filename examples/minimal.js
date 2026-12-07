import { sdpParser } from '../dist/SdpParser.js';
// from node app
// import { sdpParser } from '@ldthomas/sdp';

// only the minimum required fields
const description = `Parse a minimal session description.
Includes only the minimum required session fields.
`;
console.log('\nDESCRIPTION');
console.log(description);

const input = `v=0
o=- 0 0 IN IP4 127.0.0.1
s=session name
t=0 0
`;
const result = sdpParser(input);
console.log('\nSDP PARSER RESULT');
console.dir(result, { depth: null });
