import { sdpParser } from '../dist/SdpParser.js';

const config = { strict: false, field: true };
let result;
let input;
describe('simple tests', () => {
  test('version-field: valid value', () => {
    config.field = 'v';
    input = 'v=0\n';
    result = sdpParser(input, config);
    expect(result.summary.valid).toBe('YES');
    expect(result.sdp.v.version).toBe(0);
    expect(result.sdp.v.raw.offset).toBe(0);
    expect(result.sdp.v.raw.length).toBe(4);
    expect(Array.from(result.sdp.v.raw.bytes)).toEqual([118, 61, 48, 10]);
  });
  test('version-field: invalid value', () => {
    config.field = 'v';
    input = 'v=99\n';
    result = sdpParser(input, config);
    expect(result.summary.valid).toBe('NO');
    expect(result.events[0].message).toBe('version number 99 is not 0');
  });
  test('session-name-field: valid utf-8 text', () => {
    config.field = 's';
    input = 's=hello world \xf0\x9f\x98\x8e\n';
    result = sdpParser(input, config);
    expect(result.summary.valid).toBe('YES');
    expect(result.sdp.s.sessionName).toBe('hello world 😎');
  });
  test('session-name-field: invalid utf-8 text', () => {
    config.field = 's';
    input = 's=hello world \xf0\x9f\x98\n';
    result = sdpParser(input, config);
    expect(result.summary.valid).toBe('YES');
    expect(result.sdp.s.sessionName).toBe('hello world \\xF0\\x9F\\x98');
  });
  test('information-field: valid utf-8 text', () => {
    config.field = 'i';
    input = 'i=cool info \xf0\x9f\x98\x8e\n';
    result = sdpParser(input, config);
    expect(result.summary.valid).toBe('YES');
    expect(result.sdp.i.information).toBe('cool info 😎');
  });
  test('information-field: invalid utf-8 text', () => {
    config.field = 'i';
    input = 'i=bad info \xf0\x9f\x98\n';
    result = sdpParser(input, config);
    expect(result.summary.valid).toBe('YES');
    expect(result.sdp.i.information).toBe('bad info \\xF0\\x9F\\x98');
  });
});
describe('origin-field', () => {
  test('origin-field: IP4-address', () => {
    config.field = 'o';
    input = 'o=jdoe 3724395000 3724395001 IN IP4 223.255.255.255\n';
    result = sdpParser(input, config);
    expect(result.summary.valid).toBe('YES');
    expect(result.sdp.o.username).toBe('jdoe');
    expect(result.sdp.o.addressType).toBe('IP4-address');
    expect(result.sdp.o.address).toBe('223.255.255.255');
  });
  test('origin-field: IP6-address', () => {
    config.field = 'o';
    input = 'o=CoolDude 3724395000 3724395001 IN IP6 FFFF::223.255.255.255\n';
    result = sdpParser(input, config);
    expect(result.summary.valid).toBe('YES');
    expect(result.sdp.o.username).toBe('CoolDude');
    expect(result.sdp.o.addressType).toBe('IP6-address');
    expect(result.sdp.o.address).toBe('FFFF::223.255.255.255');
  });
  test('origin-field: FQDN address', () => {
    config.field = 'o';
    input = 'o=CoolDude 3724395000 3724395001 IN IP6 crazy.me\n';
    result = sdpParser(input, config);
    expect(result.summary.valid).toBe('YES');
    expect(result.sdp.o.username).toBe('CoolDude');
    expect(result.sdp.o.addressType).toBe('FQDN');
    expect(result.sdp.o.address).toBe('crazy.me');
  });
  test('origin-field: extension address', () => {
    config.field = 'o';
    input = 'o=CoolDude 3724395000 3724395001 IN IP6 crazy.^me\n';
    result = sdpParser(input, config);
    expect(result.summary.valid).toBe('YES');
    expect(result.sdp.o.username).toBe('CoolDude');
    expect(result.sdp.o.addressType).toBe('extn-addr');
    expect(result.sdp.o.address).toBe('crazy.^me');
  });
  test('origin-field: invalid usesrname', () => {
    config.field = 'o';
    input = 'o=jdoe\x00 3724395000 3724395001 IN IP4 223.255.255.255\n';
    result = sdpParser(input, config);
    expect(result.summary.valid).toBe('NO');
    expect(result.events[0].location).toEqual({ lineNumber: 1, lineOffset: 6 });
  });
});

describe('phone-field', () => {
  test.each([
    ['+1-202-555-0100', { phone: '+1-202-555-0100' }],
    ['+1-202-555-0100 (office)', { phone: '+1-202-555-0100', comment: 'office' }],
    ['Alice <+1-202-555-0100>', { displayName: 'Alice', phone: '+1-202-555-0100' }],
  ])('parses %s', (phoneNumber, value) => {
    config.field = 'p';
    result = sdpParser(`p=${phoneNumber}\n`, config);
    expect(result.summary.valid).toBe('YES');
    const { raw, ...phone } = result.sdp.p[0];
    expect(phone).toStrictEqual(value);
    expect(raw.length).toBe(inputLength(`p=${phoneNumber}\n`));
  });
});

function inputLength(value) {
  return new TextEncoder().encode(value).length;
}
describe('connection-field', () => {
  test.each([
    [
      'IP4 unicast',
      'IN IP4 223.255.255.255',
      {
        nettype: 'IN',
        addrtype: 'IP4',
        castType: 'unicast',
        addressType: 'IP4-address',
        address: '223.255.255.255',
      },
    ],
    [
      'IP6 unicast',
      'IN IP6 ::abcd',
      {
        nettype: 'IN',
        addrtype: 'IP6',
        castType: 'unicast',
        addressType: 'IP6-address',
        address: '::abcd',
      },
    ],
    [
      'Full Quilified Domain Name',
      'IN IP4 example.com',
      {
        nettype: 'IN',
        addrtype: 'IP4',
        addressType: 'FQDN',
        address: 'example.com',
      },
    ],
    [
      'extension address',
      'IN IP4 funny!%addr',
      {
        nettype: 'IN',
        addrtype: 'IP4',
        addressType: 'extn-addr',
        address: 'funny!%addr',
      },
    ],
    [
      'multicast IP4 w/numaddr',
      'IN IP4 224.255.255.255/0/3',
      {
        nettype: 'IN',
        addrtype: 'IP4',
        addressType: 'IP4-multicast',
        address: '224.255.255.255',
        castType: 'multicast',
        ttl: 0,
        numaddr: 3,
      },
    ],
    [
      'multicast IP4 w/out numaddr',
      'IN IP4 224.255.255.255/0',
      {
        nettype: 'IN',
        addrtype: 'IP4',
        addressType: 'IP4-multicast',
        address: '224.255.255.255',
        castType: 'multicast',
        ttl: 0,
      },
    ],
    [
      'multicast IP6 w/numaddr',
      'IN IP6 ff00::/3',
      {
        nettype: 'IN',
        addrtype: 'IP6',
        addressType: 'IP6-multicast',
        address: 'ff00::',
        castType: 'multicast',
        numaddr: 3,
      },
    ],
    [
      'multicast IP6 w/out numaddr',
      'IN IP6 ff00::',
      {
        nettype: 'IN',
        addrtype: 'IP6',
        addressType: 'IP6-multicast',
        address: 'ff00::',
        castType: 'multicast',
      },
    ],
  ])('%s: %s', (title, connection, value) => {
    config.field = 'c';
    result = sdpParser(`c=${connection}\n`, config);
    expect(result.summary.valid).toBe('YES');
    const { raw, ...c } = result.sdp.c;
    expect(c).toStrictEqual(value);
    expect(raw.length).toBe(inputLength(`c=${connection}\n`));
  });
  test('c= at session level', () => {
    config.field = false;
    const input = `v=0
o=jdoe 3724394400 3724394405 IN IP4 198.51.100.1
s=Call to John Smith
c=IN IP4 198.51.100.1
t=0 0
m=audio 49170 RTP/AVP 0
m=audio 49180 RTP/AVP 0
m=video 51372 RTP/AVP 99
c=IN IP6 2001:db8::2
a=rtpmap:99 h263-1998/90000
`;
    result = sdpParser(input, config);
    expect(result.summary.valid).toBe('YES');
  });
  test('c= at all media levels', () => {
    config.field = false;
    const input = `v=0
o=jdoe 3724394400 3724394405 IN IP4 198.51.100.1
s=Call to John Smith
t=0 0
m=audio 49170 RTP/AVP 0
c=IN IP4 198.51.100.1
m=audio 49180 RTP/AVP 0
c=IN IP4 198.51.100.1
m=video 51372 RTP/AVP 99
c=IN IP6 2001:db8::2
a=rtpmap:99 h263-1998/90000
`;
    result = sdpParser(input, config);
    expect(result.summary.valid).toBe('YES');
  });
  test('c= not at session or at all media levels', () => {
    config.field = false;
    const input = `v=0
o=jdoe 3724394400 3724394405 IN IP4 198.51.100.1
s=Call to John Smith
t=0 0
m=audio 49170 RTP/AVP 0
m=audio 49180 RTP/AVP 0
c=IN IP4 198.51.100.1
m=video 51372 RTP/AVP 99
c=IN IP6 2001:db8::2
a=rtpmap:99 h263-1998/90000
`;
    result = sdpParser(input, config);
    expect(result.summary.valid).toBe('NO');
    expect(result.events.length).toBe(1);
    expect(result.events[0].message).toContain('missing connection field(s)');
  });
});
describe('bandwidth-field', () => {
  test('CT', () => {
    config.field = true;
    config.field = 'b';
    input = 'b=CT:128\n';
    result = sdpParser(input, config);
    expect(result.summary.valid).toBe('YES');
    expect(result.sdp.b[0].type).toBe('CT');
    expect(result.sdp.b[0].bandwidth).toBe(128);
  });
  test('AS', () => {
    config.field = 'b';
    input = 'b=AS:256\n';
    result = sdpParser(input, config);
    expect(result.summary.valid).toBe('YES');
    expect(result.sdp.b[0].type).toBe('AS');
    expect(result.sdp.b[0].bandwidth).toBe(256);
  });
  test('unregistered-type', () => {
    config.field = 'b';
    input = 'b=unregistered-type:256\n';
    result = sdpParser(input, config);
    expect(result.summary.valid).toBe('YES');
    expect(result.sdp.b[0].type).toBe('unregistered-type');
    expect(result.sdp.b[0].bandwidth).toBe(256);
  });
  test('bad type', () => {
    config.field = 'b';
    input = 'b=(AS):256\n';
    result = sdpParser(input, config);
    expect(result.summary.valid).toBe('NO');
    expect(result.events[0].severity).toBe('fatal');
  });
  test('bad bandwidth', () => {
    config.field = 'b';
    input = 'b=AS:a256\n';
    result = sdpParser(input, config);
    expect(result.summary.valid).toBe('NO');
    expect(result.events[0].severity).toBe('fatal');
  });
});

describe('repeat-field typed-time parsing', () => {
  test('captures bigint value and optional unit letter', () => {
    input =
      'v=0\n' +
      'o=- 3724395000 3724395001 IN IP4 223.255.255.255\n' +
      's=demo\n' +
      't=2873397496 2873404696\n' +
      'r=1000h 1000 200m\n';
    result = sdpParser(input, { strict: false, field: false, trace: false });
    expect(result.summary.valid).toBe('YES');
    const repeat = result.sdp.time[0].repeat[0].r[0];
    expect(repeat.interval).toStrictEqual({ time: 1000n, unit: 'h' });
    expect(repeat.times).toStrictEqual([{ time: 1000n }, { time: 200n, unit: 'm' }]);
  });
});

describe('zone-field typed-time parsing', () => {
  test('reuses typed-time parser, including signed offsets', () => {
    input =
      'v=0\n' +
      'o=- 3724395000 3724395001 IN IP4 223.255.255.255\n' +
      's=demo\n' +
      't=2873397496 2873404696\n' +
      'r=7d 1h 0\n' +
      'z=2882844526 -1h 2898848070 30m\n';
    result = sdpParser(input, { strict: false, field: false, trace: false });
    expect(result.summary.valid).toBe('YES');
    const zone = result.sdp.time[0].repeat[0].z;
    expect(zone.times).toStrictEqual([
      { time: 2882844526n, offset: { time: -1n, unit: 'h' } },
      { time: 2898848070n, offset: { time: 30n, unit: 'm' } },
    ]);
  });
});

describe('time-description combinations', () => {
  function parseSession(timeLines) {
    const body =
      'v=0\n' +
      'o=- 3724395000 3724395001 IN IP4 223.255.255.255\n' +
      's=demo\n' +
      `${timeLines}\n`;
    return sdpParser(body, { strict: false, field: false, trace: false });
  }

  test('one time-description with zero repeat fields', () => {
    const parsed = parseSession('t=2873397496 2873404696');
    expect(parsed.summary.valid).toBe('YES');
    expect(parsed.sdp.time).toHaveLength(1);
    expect(parsed.sdp.time[0].t).toMatchObject({
      start: 2873397496n,
      stop: 2873404696n,
    });
    expect(parsed.sdp.time[0].repeat).toBeUndefined();
  });

  test('one time-description with one repeat field and no zone-field', () => {
    const parsed = parseSession('t=2873397496 2873404696\nr=7d 1h 0');
    expect(parsed.summary.valid).toBe('YES');
    expect(parsed.sdp.time).toHaveLength(1);
    expect(parsed.sdp.time[0].repeat).toHaveLength(1);
    expect(parsed.sdp.time[0].repeat[0].r).toHaveLength(1);
    expect(parsed.sdp.time[0].repeat[0].z).toBeUndefined();
  });

  test('one time-description with two repeat fields and a zone-field', () => {
    const parsed = parseSession(
      't=2873397496 2873404696\nr=7d 1h 0\nr=10h 30m 15m\nz=2882844526 -1h 2898848070 30m',
    );
    expect(parsed.summary.valid).toBe('YES');
    expect(parsed.sdp.time).toHaveLength(1);
    expect(parsed.sdp.time[0].repeat).toHaveLength(1);
    expect(parsed.sdp.time[0].repeat[0].r).toHaveLength(2);
    expect(parsed.sdp.time[0].repeat[0].z).toMatchObject({
      times: [
        { time: 2882844526n, offset: { time: -1n, unit: 'h' } },
        { time: 2898848070n, offset: { time: 30n, unit: 'm' } },
      ],
    });
  });

  test('two time-descriptions with different repeat/zone combinations', () => {
    const parsed = parseSession(
      't=2873397496 2873404696\nr=7d 1h 0\n' +
        't=3034423619 3042462419\nr=8h 1h 0\nr=12h 2h 30m\nz=3034423619 -30m 3042462419 20m',
    );
    expect(parsed.summary.valid).toBe('YES');
    expect(parsed.sdp.time).toHaveLength(2);

    expect(parsed.sdp.time[0].repeat).toHaveLength(1);
    expect(parsed.sdp.time[0].repeat[0].r).toHaveLength(1);
    expect(parsed.sdp.time[0].repeat[0].z).toBeUndefined();

    expect(parsed.sdp.time[1].repeat).toHaveLength(1);
    expect(parsed.sdp.time[1].repeat[0].r).toHaveLength(2);
    expect(parsed.sdp.time[1].repeat[0].z.times).toStrictEqual([
      { time: 3034423619n, offset: { time: -30n, unit: 'm' } },
      { time: 3042462419n, offset: { time: 20n, unit: 'm' } },
    ]);
  });
});
describe('key-field', () => {
  test('key-field with arbitrary characters', () => {
    config.field = 'k';
    input = 'k=abc\x0bxyz\xff\n';
    result = sdpParser(input, config);
    expect(result.summary.valid).toBe('YES');
    expect(result.events[0].message).toBe('key-field ignored: abc\\x0Bxyz\\xFF');
  });
});
describe('attribute-field', () => {
  test('simple attribute name', () => {
    config.field = 'a';
    input = 'a=recvonly\n';
    result = sdpParser(input, config);
    expect(result.summary.valid).toBe('YES');
    expect(result.sdp.a[0].name).toBe('recvonly');
    expect(result.sdp.a[0].value).toBeUndefined();
  });
  test('attribute name and value', () => {
    config.field = 'a';
    input = 'a=orient:portrait\n';
    result = sdpParser(input, config);
    expect(result.summary.valid).toBe('YES');
    expect(result.sdp.a[0].name).toBe('orient');
    expect(result.sdp.a[0].value).toBe('portrait');
  });
});
describe('media-description combinations', () => {
  function parseSession(mediaLines) {
    const body =
      'v=0\n' +
      'o=- 3724395000 3724395001 IN IP4 223.255.255.255\n' +
      's=demo\n' +
      `i=session info\n` +
      `c=IN IP4 223.255.255.255\n` +
      `b=AS:128\n` +
      `t=1000000000 1000000000\n` +
      `k=obsolete\n` +
      `a=session/attr\n` +
      `${mediaLines}`;
    return sdpParser(body, { strict: false, mediaField: false });
  }

  test('one media-description with connection field', () => {
    const media = `m=video 49170/2 RTP/AVP 31
c=IN IP4 223.255.255.255
`;
    const parsed = parseSession(media);
    expect(parsed.summary.valid).toBe('YES');
    expect(parsed.sdp.media).toHaveLength(1);
    expect(parsed.sdp.media[0].m).toMatchObject({
      media: 'video',
      port: 49170,
      portCount: 2,
      protocol: 'RTP/AVP',
      format: ['31'],
    });
  });
  test('two media-description with connection fields', () => {
    const media = `m=video 49170/2 RTP/AVP 31
c=IN IP4 223.255.255.255
m=audio 49170 RTP/AVP 31 32 33
c=IN IP6 ::223.255.255.255
`;
    const parsed = parseSession(media);
    expect(parsed.summary.valid).toBe('YES');
    expect(parsed.sdp.media).toHaveLength(2);
    expect(parsed.sdp.media[0].m).toMatchObject({
      media: 'video',
      port: 49170,
      portCount: 2,
      protocol: 'RTP/AVP',
      format: ['31'],
    });
    expect(parsed.sdp.media[1].m).toMatchObject({
      media: 'audio',
      port: 49170,
      protocol: 'RTP/AVP',
      format: ['31', '32', '33'],
    });
  });
  test('two media-description with all media fields', () => {
    const media = `m=video 49170/2 RTP/AVP 31
c=IN IP4 223.255.255.255
m=audio 49170 RTP/AVP 31 32 33
i=cool info \xf0\x9f\x98\x8e
c=IN IP6 ::223.255.255.255
b=CT:128
k=abc\x0bxyz\xff
a=recvonly
`;
    const parsed = parseSession(media);
    expect(parsed.summary.valid).toBe('YES');
    expect(parsed.sdp.media).toHaveLength(2);
    expect(parsed.sdp.media[0].m).toMatchObject({
      media: 'video',
      port: 49170,
      portCount: 2,
      protocol: 'RTP/AVP',
      format: ['31'],
    });
    expect(parsed.sdp.media[1].m).toMatchObject({
      media: 'audio',
      port: 49170,
      protocol: 'RTP/AVP',
      format: ['31', '32', '33'],
    });
    expect(parsed.sdp.media[1].i).toMatchObject({
      information: 'cool info 😎',
    });
    expect(parsed.sdp.media[1].c).toMatchObject([
      {
        nettype: 'IN',
        addrtype: 'IP6',
        castType: 'unicast',
        addressType: 'IP6-address',
        address: '::223.255.255.255',
      },
    ]);
    expect(parsed.sdp.media[1].b).toMatchObject([
      {
        type: 'CT',
        bandwidth: 128,
      },
    ]);
    expect(parsed.sdp.media[1].k).toBeUndefined();
    expect(parsed.sdp.media[1].a).toMatchObject([
      {
        name: 'recvonly',
      },
    ]);
  });
  test('validate separation of session level from media level', () => {
    const media = `m=video 49170/2 RTP/AVP 31
c=IN IP4 223.255.255.255
m=audio 49170 RTP/AVP 31 32 33
i=cool info \xf0\x9f\x98\x8e
c=IN IP6 ::223.255.255.255
b=CT:128
k=abc\x0bxyz\xff
a=recvonly
`;
    const parsed = parseSession(media);
    expect(parsed.summary.valid).toBe('YES');
    expect(parsed.sdp.media).toHaveLength(2);
    expect(parsed.sdp.media[0].m).toMatchObject({
      media: 'video',
      port: 49170,
      portCount: 2,
      protocol: 'RTP/AVP',
      format: ['31'],
    });
    expect(parsed.sdp.media[1].m).toMatchObject({
      media: 'audio',
      port: 49170,
      protocol: 'RTP/AVP',
      format: ['31', '32', '33'],
    });
    expect(parsed.sdp.media[1].i).toMatchObject({
      information: 'cool info 😎',
    });
    expect(parsed.sdp.media[1].c).toMatchObject([
      {
        nettype: 'IN',
        addrtype: 'IP6',
        castType: 'unicast',
        addressType: 'IP6-address',
        address: '::223.255.255.255',
      },
    ]);
    expect(parsed.sdp.media[1].b).toMatchObject([
      {
        type: 'CT',
        bandwidth: 128,
      },
    ]);
    expect(parsed.sdp.media[1].k).toBeUndefined();
    expect(parsed.sdp.media[1].a).toMatchObject([
      {
        name: 'recvonly',
      },
    ]);
    expect(parsed.sdp.i).toMatchObject({
      information: 'session info',
    });
    expect(parsed.sdp.c).toMatchObject({
      nettype: 'IN',
      addrtype: 'IP4',
      castType: 'unicast',
      addressType: 'IP4-address',
      address: '223.255.255.255',
    });
    expect(parsed.sdp.b).toMatchObject([
      {
        type: 'AS',
        bandwidth: 128,
      },
    ]);
    expect(parsed.sdp.k).toBeUndefined();
    expect(parsed.sdp.a).toMatchObject([
      {
        name: 'session/attr',
      },
    ]);
  });
});
