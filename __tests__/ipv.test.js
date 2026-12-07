import { Parser } from '@ldthomas/apg-esm';
import Grammar from '../dist/sdp-grammar.js';
import { initParserData } from '../dist/utilities.js';
import callbacks from '../dist/parser-callbacks.js';
import fs from 'node:fs';

let json = fs.readFileSync('__tests__/data/ipv4Digits.json', 'utf8');
const digits = JSON.parse(json);
json = fs.readFileSync('__tests__/data/ipv4Address.json', 'utf8');
const ipv4Address = JSON.parse(json);

const grammar = new Grammar();
const parser = new Parser(grammar);
for (const [ruleName, callback] of Object.entries(callbacks)) {
  parser.setCallback(ruleName, callback);
}

let result;
let data;
describe('IPv4 digits', () => {
  test.each(digits.validIpv4Digits)('valid IPv4 digits: %s', (digit) => {
    data = initParserData(digit);
    result = parser.parse('decimal-uchar', digit, data);
    expect(result.success).toBe(true);
  });
  test.each(digits.invalidIpv4Digits)('invalid IPv4 digits: %s', (digit) => {
    data = initParserData(digit);
    result = parser.parse('decimal-uchar', digit, data);
    expect(result.success).toBe(false);
  });
  test.each(digits.validb1)('valid b1 digits: %s', (digit) => {
    data = initParserData(digit);
    result = parser.parse('b1', digit, data);
    expect(result.success).toBe(true);
  });
  test.each(digits.invalidb1)('invalid b1 digits: %s', (digit) => {
    data = initParserData(digit);
    result = parser.parse('b1', digit, data);
    expect(result.success).toBe(false);
  });
  test.each(digits.validm1)('valid m1 digits: %s', (digit) => {
    data = initParserData(digit);
    result = parser.parse('m1', digit, data);
    expect(result.success).toBe(true);
  });
  test.each(digits.invalidm1)('invalid m1 digits: %s', (digit) => {
    data = initParserData(digit);
    result = parser.parse('m1', digit, data);
    expect(result.success).toBe(false);
  });
});
describe('IP4-address', () => {
  test.each(ipv4Address.valid)('valid IP4-address: %s', (digit) => {
    data = initParserData(digit);
    result = parser.parse('IP4-address', digit, data);
    expect(result.success).toBe(true);
  });
  test.each(ipv4Address.invalid)('invalid IP4-address: %s', (digit) => {
    data = initParserData(digit);
    result = parser.parse('IP4-address', digit, data);
    expect(result.success).toBe(false);
  });
});
const ipv6valid = fs
  .readFileSync('__tests__/data/ip6Valid.txt', 'utf8')
  .split(/\r?\n/)
  .map((s) => s.trim().replace(/^"(.*)"$/, '$1'))
  .filter(Boolean);
const ipv6invalid = fs
  .readFileSync('__tests__/data/ip6Invalid.txt', 'utf8')
  .split(/\r?\n/)
  .map((s) => s.trim().replace(/^"(.*)"$/, '$1'))
  .filter(Boolean);
describe('test IP6-address', () => {
  const parser = new Parser(grammar);
  for (const [ruleName, callback] of Object.entries(callbacks)) {
    parser.setCallback(ruleName, callback);
  }
  test.each(ipv6valid)('valid IP6-address: %s', (addr) => {
    data = initParserData(addr, { strict: false });
    result = parser.parse('IP6-address', addr, data);
    expect(result.success).toBe(true);
  });
  test.each(ipv6invalid)('invalid IP6-address: %s', (addr) => {
    data = initParserData(addr, { strict: false });
    try {
      result = parser.parse('IP6-address', addr, data);
      expect(result.success).toBe(false);
    } catch (e) {
      expect(false).toBe(false);
    }
  });
});
const valid6 = fs
  .readFileSync('__tests__/data/Ipv6address.txt', 'utf8')
  .split(/\r?\n/)
  .map((s) => s.trim().replace(/^"(.*)"$/, '$1'))
  .filter(Boolean);
const invalid6 = fs
  .readFileSync('__tests__/data/inIpv6address.txt', 'utf8')
  .split(/\r?\n/)
  .map((s) => s.trim().replace(/^"(.*)"$/, '$1'))
  .filter(Boolean);
describe('test IPv6address', () => {
  const parser = new Parser(grammar);
  for (const [ruleName, callback] of Object.entries(callbacks)) {
    parser.setCallback(ruleName, callback);
  }
  test.each(ipv6valid)('valid IPv6address: %s', (addr) => {
    data = initParserData(addr, { strict: false });
    result = parser.parse('IPv6address', addr, data);
    expect(result.success).toBe(true);
  });
  test.each(ipv6invalid)('invalid IPv6address: %s', (addr) => {
    data = initParserData(addr, { strict: false });
    try {
      result = parser.parse('IPv6address', addr, data);
      expect(result.success).toBe(false);
    } catch (e) {
      expect(false).toBe(false);
    }
  });
});
