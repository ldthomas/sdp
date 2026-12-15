import { sdpParser } from '../dist/SdpParser.js';
// from node app
// import { sdpParser } from '@ldthomas/sdp';

// multiple media fields in the media-description

// NOTES:
// 1.) all possible fields in the first media description
// 2.) information field has utf-8 encoded information
// 3.) key field is obolete, RFC 8866 requires it to be ignored
// 4.) line endings in CRLF, LF and CR
// 5.) information-field has utf-8 encoded dat.

const description = `Parse a session description with multiple media-descriptions.
Input has mutliple line ending types, CRLF, LF and CR.
information-field has utf-8 encoded data.
`;
console.log('\nDESCRIPTION');
console.log(description);
let input = `v=0
o=jdoe 3724394400 3724394405 IN IP4 198.51.100.1
s=session name\r
t=0 0
m=audio 49170 RTP/AVP 31 32 33
i=cool info \xf0\x9f\x98\x8e
c=IN IP6 ::223.255.255.255
b=CT:128\r
k=abc\x0bxyz\xff
a=recvonly
m=video 49170/2 RTP/AVP 31
`;
input += 'c=IN IP4 223.255.255.255\r';
const result = sdpParser(input);
console.log('\nSUMMARY');
console.dir(result.summary, { depth: null });
console.log('\nMEDIA DESCRIPTIONs');
for (const media of result.sdp.media) {
  console.dir(media, { depth: null });
}
