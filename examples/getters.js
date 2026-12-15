import { sdpParser } from '../dist/SdpParser.js';
import * as g from '../dist/sdp-getters.js';
// from node app
// import { sdpParser, getters as g } from '@ldthomas/sdp';

// multiple media fields in the media-description

const description = `Demonstrate the use of the convenience "getter" funtions.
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
const sdp = result.sdp;
console.log('\nSUMMARY');
console.dir(result.summary, { depth: null });
const field = g.getOrigin(result.sdp);
if (field) {
  const { raw, ...origin } = field;
  console.log('\nTHE ORIGIN FIELD (without raw bytes)');
  console.dir(origin, { depth: null });
}
const media = g.getMedia(sdp);
if (media) {
  const field = g.getMediaField(media[0]);
  if (field) {
    const { raw, ...mfield } = field;
    console.log('\nTHE 1st MEDIA FIELD (without raw bytes)');
    console.dir(mfield, { depth: null });
  }
}
const video = g.getMediaByName(sdp, 'video');
if (video) {
  const vfield = g.getMediaField(video[0]);
  const { raw, ...mvideo } = vfield;
  console.log('\nTHE MEDIA VIDEO FIELD (without raw bytes)');
  console.dir(mvideo, { depth: null });
}
