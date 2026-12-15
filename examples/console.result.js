import { sdpParser } from '../dist/SdpParser.js';
import { consoleResult } from '../dist/utilities.js';
// from node app
// import { sdpParser, consoleResult } from '@ldthomas/sdp';

// multiple media fields in the media-description

// NOTES:
// 1.) all possible fields in the first media description
// 2.) information field has utf-8 encoded information
// 3.) key field is obolete, RFC 8866 requires it to be ignored
// 4.) line endings in CRLF, LF and CR
// 5.) information-field has utf-8 encoded dat.

const description = `This is the same example as media.js except
that it demonstrates the convenience display function 'consoleResult().
'consoleResult()' displays the parsed SDP object in a flat format
with one-to-one correspondence between the parsed objects and the input
field lines. Raw byte are omitted for readablity.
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
consoleResult(result, input);
