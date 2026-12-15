import { sdpParser } from '../dist/SdpParser.js';
import * as g from '../dist/sdp-getters.js';

const input =
  'v=0\n' +
  'o=- 3724395000 3724395001 IN IP4 223.255.255.255\n' +
  's=demo\n' +
  'i=info\n' +
  'u=https://example.com\n' +
  'e=Alice B. Toklas  <local.part@  foo . bar .baz (xxx) (comment)>\n' +
  'e=alice@foo.bar.baz\n' +
  'p=+1-202-555-0100 (office)\n' +
  'p=+1-800-555-1234\n' +
  'c=IN IP4 223.255.255.255\n' +
  'b=AS:128\n' +
  'b=CT:512\n' +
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
  'b=AS:128\n' +
  'b=CT:512\n' +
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
    expect(field.username).toBe('-');
    expect(field.address).toBe('223.255.255.255');
  });
  test('session-name-field', () => {
    const field = g.getSessionName(sdp);
    expect(field.sessionName).toBe('demo');
  });
  test('information-field', () => {
    const field = g.getInformation(sdp);
    expect(field.information).toBe('info');
  });
  test('uri-field', () => {
    const field = g.getUri(sdp);
    expect(field.scheme).toBe('https');
    expect(field.host).toBe('example.com');
  });
  test('email-fields', () => {
    const fields = g.getEmails(sdp);
    expect(fields.length).toBe(2);
    expect(fields[0].displayName).toBe('Alice B. Toklas');
    expect(fields[1].displayName).toBeUndefined();
    expect(fields[1].local).toBe('alice');
  });
  test('phone-fields', () => {
    const fields = g.getPhones(sdp);
    expect(fields.length).toBe(2);
    expect(fields[0].phone).toBe('+1-202-555-0100');
    expect(fields[0].comment).toBe('office');
    expect(fields[1].phone).toBe('+1-800-555-1234');
    expect(fields[1].comment).toBeUndefined();
  });
  test('connection-field', () => {
    const field = g.getConnection(sdp);
    expect(field.nettype).toBe('IN');
    expect(field.addrtype).toBe('IP4');
    expect(field.address).toBe('223.255.255.255');
  });
  test('bandwidth-fields', () => {
    const fields = g.getBandwidths(sdp);
    expect(fields.length).toBe(2);
    expect(fields[0].type).toBe('AS');
    expect(fields[0].bandwidth).toBe(128);
    expect(fields[1].type).toBe('CT');
    expect(fields[1].bandwidth).toBe(512);
  });
  test('attribute-fields', () => {
    const fields = g.getAttributes(sdp);
    expect(fields.length).toBe(2);
    expect(fields[0].name).toBe('group');
    expect(fields[0].value).toBe('BUNDLE 0 1');
    expect(fields[1].name).toBe('setup');
    expect(fields[1].value).toBe('actpass');
  });
});
describe('getter tests: time-descriptions', () => {
  const times = g.getTimes(sdp);
  test('1st time-field', () => {
    let field = g.getTime(times[0]);
    expect(field.start).toBe(2873397496n);
    expect(field.stop).toBe(2873404696n);
    let fields = g.getRepeats(times[0]);
    expect(fields.length).toBe(3);
    expect(fields[0].interval).toEqual({ time: 7n, unit: 'd' });
    expect(fields[0].times).toEqual([{ time: 1n, unit: 'h' }, { time: 0n }]);
    expect(fields[1].interval).toEqual({ time: 8n, unit: 'd' });
    expect(fields[1].times).toEqual([{ time: 2n, unit: 'h' }, { time: 1n }]);
    expect(fields[2].interval).toEqual({ time: 9n, unit: 'd' });
    expect(fields[2].times).toEqual([{ time: 2n, unit: 'h' }, { time: 3n }]);
    field = g.getZone(times[0]);
    expect(field.times).toEqual([
      { time: 2882844526n, offset: { time: -1n, unit: 'h' } },
      { time: 2898848070n, offset: { time: 30n, unit: 'm' } },
    ]);
  });
  test('2nd time-field', () => {
    let field = g.getTime(times[1]);
    expect(field.start).toBe(2873397496n);
    expect(field.stop).toBe(2873404696n);
    let fields = g.getRepeats(times[1]);
    expect(fields.length).toBe(3);
    expect(fields[0].interval).toEqual({ time: 1n, unit: 'd' });
    expect(fields[0].times).toEqual([{ time: 2n, unit: 'h' }, { time: 3n }]);
    expect(fields[1].interval).toEqual({ time: 4n, unit: 'd' });
    expect(fields[1].times).toEqual([{ time: 5n, unit: 'h' }, { time: 6n }]);
    expect(fields[2].interval).toEqual({ time: 7n, unit: 'd' });
    expect(fields[2].times).toEqual([{ time: 8n, unit: 'h' }, { time: 9n }]);
    field = g.getZone(times[1]);
    expect(field.times).toEqual([
      { time: 2882844526n, offset: { time: -1n, unit: 'h' } },
      { time: 2898848070n, offset: { time: 30n, unit: 'm' } },
    ]);
  });
});
describe('getter tests: media-descriptions', () => {
  const media = g.getMedia(sdp);
  test('media-descriptions', () => {
    expect(media.length).toBe(3);
  });
  test('1st media-description', () => {
    let field = g.getMediaField(media[0]);
    expect(field.media).toBe('audio');
    expect(field.port).toBe(49170);
    expect(field.protocol).toBe('RTP/AVP');
    field = g.getMediaInformation(media[0]);
    expect(field.information).toBe('audio info');
    field = g.getMediaConnections(media[0]);
    expect(field.length).toBe(1);
    expect(field[0].nettype).toBe('IN');
    expect(field[0].addrtype).toBe('IP4');
    expect(field[0].address).toBe('198.51.100.1');
  });
  test('2nd media-description', () => {
    let field = g.getMediaField(media[1]);
    expect(field.media).toBe('audio');
    expect(field.port).toBe(49180);
    expect(field.protocol).toBe('RTP/AVP');
    field = g.getMediaInformation(media[1]);
    expect(field).toBeUndefined();
    field = g.getMediaConnections(media[1]);
    expect(field.length).toBe(1);
    expect(field[0].nettype).toBe('IN');
    expect(field[0].addrtype).toBe('IP4');
    expect(field[0].address).toBe('198.51.100.1');
  });
  test('3rd media-description', () => {
    let field = g.getMediaField(media[2]);
    expect(field.media).toBe('video');
    expect(field.port).toBe(51372);
    expect(field.protocol).toBe('RTP/AVP');
    expect(field.format[0]).toBe('99');
    field = g.getMediaInformation(media[2]);
    expect(field).toBeUndefined();
    field = g.getMediaConnections(media[2]);
    expect(field.length).toBe(2);
    expect(field[0].nettype).toBe('IN');
    expect(field[0].addrtype).toBe('IP6');
    expect(field[0].address).toBe('2001:db8::2');
    expect(field[1].nettype).toBe('IN');
    expect(field[1].addrtype).toBe('IP4');
    expect(field[1].address).toBe('1.1.1.255');
    field = g.getMediaBandwidths(media[2]);
    expect(field.length).toBe(2);
    expect(field[0].type).toBe('AS');
    expect(field[0].bandwidth).toBe(128);
    expect(field[1].type).toBe('CT');
    expect(field[1].bandwidth).toBe(512);
    field = g.getMediaAttributes(media[2]);
    expect(field.length).toBe(3);
    expect(field[0].name).toBe('rtcp');
    expect(field[1].name).toBe('ptime');
    expect(field[2].name).toBe('rtpmap');
  });
});
describe('getter tests: get attributes by name', () => {
  test('group', () => {
    const fields = g.getAttributesByName(sdp, 'group');
    expect(fields.length).toBe(1);
    expect(fields[0].name).toBe('group');
  });
  test('setup', () => {
    const fields = g.getAttributesByName(sdp, 'setup');
    expect(fields.length).toBe(1);
    expect(fields[0].name).toBe('setup');
  });
});
describe('getter tests: get media attributes by name', () => {
  const media = g.getMedia(sdp);
  test('rtcp', () => {
    expect(media.length).toBe(3);
    let fields = g.getMediaAttributesByName(media[0], 'rtcp');
    expect(fields).toBeUndefined();
    fields = g.getMediaAttributesByName(media[1], 'rtcp');
    expect(fields).toBeUndefined();
    fields = g.getMediaAttributesByName(media[2], 'rtcp');
    expect(fields[0].value).toBe('5005');
    fields = g.getMediaAttributesByName(media[2], 'ptime');
    expect(fields[0].value).toBe('20');
    fields = g.getMediaAttributesByName(media[2], 'rtpmap');
    expect(fields[0].value).toBe('99 h263-1998/90000');
  });
});
