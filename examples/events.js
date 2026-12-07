import { sdpParser } from '../dist/SdpParser.js';
import { formatCLI } from '../dist/utilities.js';
// from node app
// import { sdpParser, formatCLI } from '@ldthomas/sdp';

// NOTES:
// Input is intentionally erroneous causing parser to emit many events.

const description = `Parse a bad session description to intentionally log many events.
`;
console.log('\nDESCRIPTION');
console.log(description);

const input = `v=1
o=jdoe 3724394400 3724394405 IN IP4 198.51.100.1
s=Call \xFFto John Smith
e=  word  .  "quoted\\"-\\"text and \x1f"   @email.com
t=0 0
m=audio 49170 RTP/AVP 31 32 33
i=cool info \xf0\x9f\x98\x8e
c=IN IP6 FFFF:ffff:223.255.255.255
b=CT:128
k=abc-xyz
a=recvonly
m=video 49170/2 RTP/AVP 31
c=IN IP4 223.255.255.255
x=bad field
`;
console.log('\nINPUT');
console.log(input);
const result = sdpParser(input);
console.log('\nSUMMARY');
console.dir(result.summary, { depth: null });
if (result.events) {
  console.log('\nEVENTS: COMMAND LINE INTERFACE(CLI)');
  console.log(formatCLI(result.events));
  console.log('\nEVENT OBJECTS');
  for (const event of result.events) {
    console.dir(event, { depth: null });
  }
}
if (result.error) {
  console.log('\nERROR');
  console.log(result.error);
}
