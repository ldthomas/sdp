import { sdpParser } from '../dist/SdpParser.js';
const config = { strict: false, field: true, trace: false };
import fs from 'node:fs';

let json = fs.readFileSync('__tests__/data/rfc3986-5.4.1-tests.json', 'utf8');
const normal = JSON.parse(json);

let result;
let input;
let uri;
let value;
describe('URI testing: 5.4.1 & 5.4.2  Normal & Abnormal Examples', () => {
  test.each(normal.tests)('URI: $expected.uri', ({ expected }) => {
    input = `u=${expected.uri}\n`;
    result = sdpParser(input, config).sdp.u;
    const { raw, ...check } = result;
    expect(check).toStrictEqual(expected);
  });
});
describe('scheme', () => {
  test('http://Alice@example.com:5000/a/b/c?query#frag', () => {
    uri = 'http://Alice@example.com:5000/a/b/c?query#frag';
    input = `u=${uri}\n`;
    result = sdpParser(input, config).sdp.u;
    value = {
      uri: uri,
      scheme: 'http',
      userinfo: 'Alice',
      host: 'example.com',
      hostType: 'reg-name',
      port: 5000,
      path: '/a/b/c',
      query: 'query',
      fragment: 'frag',
    };
    const { raw, ...check } = result;
    expect(check).toStrictEqual(value);
  });
  test('http://example.com:5000/a/b/c?query#frag', () => {
    uri = 'http://example.com:5000/a/b/c?query#frag';
    input = `u=${uri}\n`;
    result = sdpParser(input, config).sdp.u;
    value = {
      uri: uri,
      scheme: 'http',
      host: 'example.com',
      hostType: 'reg-name',
      port: 5000,
      path: '/a/b/c',
      query: 'query',
      fragment: 'frag',
    };
    const { raw, ...check } = result;
    expect(check).toStrictEqual(value);
  });
  test('http://example.com/a/b/c?query#frag', () => {
    uri = 'http://example.com/a/b/c?query#frag';
    input = `u=${uri}\n`;
    result = sdpParser(input, config).sdp.u;
    value = {
      uri: uri,
      scheme: 'http',
      host: 'example.com',
      hostType: 'reg-name',
      path: '/a/b/c',
      query: 'query',
      fragment: 'frag',
    };
    const { raw, ...check } = result;
    expect(check).toStrictEqual(value);
  });
  test('http:/a/b/c?query#frag', () => {
    uri = 'http:/a/b/c?query#frag';
    input = `u=${uri}\n`;
    result = sdpParser(input, config).sdp.u;
    value = {
      uri: uri,
      scheme: 'http',
      path: '/a/b/c',
      query: 'query',
      fragment: 'frag',
    };
    const { raw, ...check } = result;
    expect(check).toStrictEqual(value);
  });
  test('http:/a:b', () => {
    uri = 'http:/a:b';
    input = `u=${uri}\n`;
    result = sdpParser(input, config).sdp.u;
    value = {
      uri: uri,
      scheme: 'http',
      path: '/a:b',
    };
    const { raw, ...check } = result;
    expect(check).toStrictEqual(value);
  });
  test('http:a:b', () => {
    uri = 'http:a:b';
    input = `u=${uri}\n`;
    result = sdpParser(input, config).sdp.u;
    value = {
      uri: uri,
      scheme: 'http',
      path: 'a:b',
    };
    const { raw, ...check } = result;
    expect(check).toStrictEqual(value);
  });
  test('host with leading IPv4 pattern', () => {
    uri = 'http://1.1.1.1host';
    input = `u=${uri}\n`;
    result = sdpParser(input, config).sdp.u;
    value = {
      uri: 'http://1.1.1.1host',
      scheme: 'http',
      host: '1.1.1.1host',
      hostType: 'reg-name',
      path: '',
    };
    const { raw, ...check } = result;
    expect(check).toStrictEqual(value);
  });
});
describe('no scheme', () => {
  test('//Alice@example.com:5000/a/b/c?query#frag', () => {
    uri = '//Alice@example.com:5000/a/b/c?query#frag';
    input = `u=${uri}\n`;
    result = sdpParser(input, config).sdp.u;
    value = {
      uri: uri,
      userinfo: 'Alice',
      host: 'example.com',
      hostType: 'reg-name',
      port: 5000,
      path: '/a/b/c',
      query: 'query',
      fragment: 'frag',
    };
    const { raw, ...check } = result;
    expect(check).toStrictEqual(value);
  });
  test('//example.com:5000/a/b/c?query#frag', () => {
    uri = '//example.com:5000/a/b/c?query#frag';
    input = `u=${uri}\n`;
    result = sdpParser(input, config).sdp.u;
    value = {
      uri: uri,
      host: 'example.com',
      hostType: 'reg-name',
      port: 5000,
      path: '/a/b/c',
      query: 'query',
      fragment: 'frag',
    };
    const { raw, ...check } = result;
    expect(check).toStrictEqual(value);
  });
  test('//example.com/a/b/c?query#frag', () => {
    uri = '//example.com/a/b/c?query#frag';
    input = `u=${uri}\n`;
    result = sdpParser(input, config).sdp.u;
    value = {
      uri: uri,
      host: 'example.com',
      hostType: 'reg-name',
      path: '/a/b/c',
      query: 'query',
      fragment: 'frag',
    };
    const { raw, ...check } = result;
    expect(check).toStrictEqual(value);
  });
  test('/a/b/c?query#frag', () => {
    uri = '/a/b/c?query#frag';
    input = `u=${uri}\n`;
    result = sdpParser(input, config).sdp.u;
    value = {
      uri: uri,
      path: '/a/b/c',
      query: 'query',
      fragment: 'frag',
    };
    const { raw, ...check } = result;
    expect(check).toStrictEqual(value);
  });
  test('/a..b', () => {
    uri = '/a..b';
    input = `u=${uri}\n`;
    result = sdpParser(input, config).sdp.u;
    value = {
      uri: uri,
      path: '/a..b',
    };
    const { raw, ...check } = result;
    expect(check).toStrictEqual(value);
  });
  test('/a:b', () => {
    uri = '/a:b';
    input = `u=${uri}\n`;
    result = sdpParser(input, config).sdp.u;
    value = {
      uri: uri,
      path: '/a:b',
    };
    const { raw, ...check } = result;
    expect(check).toStrictEqual(value);
  });
  test('path-empty', () => {
    uri = '';
    input = `u=${uri}\n`;
    result = sdpParser(input, config).sdp.u;
    value = {
      uri: '',
      path: '',
    };
    const { raw, ...check } = result;
    expect(check).toStrictEqual(value);
  });
});
describe('IP host', () => {
  test('http://1.1.1.1', () => {
    uri = 'http://1.1.1.1';
    input = `u=${uri}\n`;
    result = sdpParser(input, config).sdp.u;
    value = {
      uri: uri,
      scheme: 'http',
      host: '1.1.1.1',
      hostType: 'ipv4',
      path: '',
    };
    const { raw, ...check } = result;
    expect(check).toStrictEqual(value);
  });
  test('http://[ffff::1.1.1.1]', () => {
    uri = 'http://[ffff::1.1.1.1]';
    input = `u=${uri}\n`;
    result = sdpParser(input, config).sdp.u;
    value = {
      uri: uri,
      scheme: 'http',
      host: 'ffff::1.1.1.1',
      hostType: 'ipv6',
      path: '',
    };
    const { raw, ...check } = result;
    expect(check).toStrictEqual(value);
  });
  test('IP future', () => {
    uri = 'http://[v7.1]';
    input = `u=${uri}\n`;
    result = sdpParser(input, config).sdp.u;
    value = {
      uri: uri,
      scheme: 'http',
      host: 'v7.1',
      hostType: 'ipvFuture',
      path: '',
    };
    const { raw, ...check } = result;
    expect(check).toStrictEqual(value);
  });
});
