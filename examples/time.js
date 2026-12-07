import { sdpParser } from '../dist/SdpParser.js';
// from node app
// import { sdpParser } from '@ldthomas/sdp';

// multiple time fields in the time-description
// repeat and zone fields present
const description = `Multiple time descriptions.
Include repeat and zone fields.
Note that all times are presented as BigInts.
`;
console.log('\nDESCRIPTION');
console.log(description);
const input = `v=0
o=jdoe 3724394400 3724394405 IN IP4 198.51.100.1
s=session name
t=2873397496 2873404696
r=7d 1h 0
z=2882844526 -1h 2898848070 30m
t=0 0
`;
const result = sdpParser(input);
console.log('\nSUMMARY');
console.dir(result.summary, { depth: null });
console.log('\nTIME DESCRIPTIONs');
for (const time of result.sdp.time) {
  console.dir(time, { depth: null });
}
