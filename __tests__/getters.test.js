import { sdpParser } from '../dist/SdpParser.js';
import * as g from '../dist/sdp-getters.js';

const input =
  'v=0\n' +
  'o=- 3724395000 3724395001 IN IP4 223.255.255.255\n' +
  's=demo\n' +
  'i=info\n' +
  'u=https://example.com\n' +
  'e=Alice B. Tokless <local.part@  foo . bar .baz (xxx) (comment)>\n' +
  'e=alice@foo.bar.baz\n' +
  'p=+1-202-555-0100 (office)\n' +
  'p=+1-800-555-1234\n' +
  'c=IN IP4 223.255.255.255\n' +
  'b=CT:128\n' +
  'b=BF:256\n' +
  't=2873397496 2873404696\n' +
  'r=7d 1h 0\n' +
  'r=8d 2h 1\n' +
  'r=9d 2h 3\n' +
  'z=2882844526 -1h 2898848070 30m\n' +
  't=2873397496 2873404696\n' +
  'r=1d 2h 3\n' +
  'r=4d 5h 6\n' +
  'r=7d 8h 9\n' +
  'z=2882844526 -1h 2898848070 30m\n' +
  'a=group:BUNDLE 0 1\n' +
  'a=setup:actpass\n' +
  'm=audio 49170 RTP/AVP 0\n' +
  'i=audio info\n' +
  'c=IN IP4 198.51.100.1\n' +
  'm=audio 49180 RTP/AVP 0\n' +
  'c=IN IP4 198.51.100.1\n' +
  'm=video 51372 RTP/AVP 99\n' +
  'c=IN IP6 2001:db8::2\n' +
  'c=IN IP4 1.1.1.255\n' +
  'b=CT:128\n' +
  'b=BF:256\n' +
  'a=rtcp:5005\n' +
  'a=ptime:20\n' +
  'a=rtpmap:99 h263-1998/90000\n';

const result = sdpParser(input);
const sdp = result.sdp;
describe('getter tests: fields', () => {
  test('version-field', () => {
    const field = g.getVersion(sdp);
    expect(field.version).toBe(0);
  });
  test('origin-field', () => {
    const field = g.getOrigin(sdp);
    console.dir(field, { depth: null });
    expect(field.username).toBe('-');
    expect(field.address).toBe('223.255.255.255');
  });
});
