import { Parser } from '@ldthomas/apg-esm';
import Grammar from '../dist/sdp-grammar.js';
import {
  charsToEscapedString,
  charsToRaw,
  extractTrailingComment,
  findSdpFieldName,
  initParserData,
  replaceCommentsWithSpace,
  replaceQuotedPairs,
} from '../dist/utilities.js';
import callbacks from '../dist/parser-callbacks.js';
// ;                              / "!" / "#" / "$" / "%" / "&"
// ;                              / "'" ; (single quote)
// ;                              / "*" / "+" / "-" / "." / "^" / "_"
// ;                              / "`" ; (Grave accent)
// ;                              / "{" / "|" / "}" / "~"
const tokenChars = "!#$%&'*+-.^_`{|}~";
const tokens = ['abc123' + tokenChars, 'ABC0987' + tokenChars + 'xyzXYZ'];
const bad = ['abc@', '()', '[]', '\\?<>', '1,2'];

// ;unreserved    = ALPHA / DIGIT / "-" / "." / "_" / "~"
// ;sub-delims    = "!" / "$" / "&" / "'" / "(" / ")" / "*" / "+" / "," / ";" / "="
// ;pchar         = unreserved / pct-encoded / sub-delims / ":" / "@"
// ;query         = *( pchar / "/" / "?" )
const unreserved = '-._~';
const subdelims = "!$&'()*+,;=";
const pchar = ':@';
const query = '/?';
const validSegment = [unreserved, subdelims, pchar, 'abc' + unreserved + '123' + subdelims];
const invalidSegment = [
  unreserved + '[]',
  unreserved + '/',
  subdelims + {},
  ':@|',
  '<>abc' + unreserved + '123' + subdelims,
];
const validQuery = [
  subdelims + query + '123',
  unreserved + query + 'abc',
  unreserved + subdelims + query + 'XYZ',
];
const invalidQuery = [query + '|', unreserved + '{}'];

// ;                       "!" / "#" /        ;  characters not including
// ;                       "$" / "%" /        ;  specials.  Used for atoms.
// ;                       "&" / "'" /
// ;                       "*" / "+" /
// ;                       "-" / "/" /
// ;                       "=" / "?" /
// ;                       "^" / "_" /
// ;                       "`" / "{" /
// ;                       "|" / "}" /
// ;                       "~"
const atext = "!#$%&'*+-/=?^_`{|}~";
const validAtoms = ['abc' + atext, atext + '123', atext + 'XYZ'];
const invalidAtoms = ['abc[' + atext, atext + '<123', atext + '>XYZ'];

const grammar = new Grammar();
const parser = new Parser(grammar);
for (const [ruleName, callback] of Object.entries(callbacks)) {
  parser.setCallback(ruleName, callback);
}

let result;
let data;
describe('test token (token-char)', () => {
  test.each(tokens)('valid tokens: %s', (token) => {
    data = initParserData(token, { strict: false });
    result = parser.parse('token', token, data);
    expect(result.success).toBe(true);
  });
  test.each(bad)('invalid tokens: %s', (token) => {
    data = initParserData(token, { strict: false });
    result = parser.parse('token', token, data);
    expect(result.success).toBe(false);
  });
});
describe('test pchar, unreserved, subdelims', () => {
  test.each(validSegment)('valid: %s', (token) => {
    data = initParserData(token, { strict: false });
    result = parser.parse('segment', token, data);
    expect(result.success).toBe(true);
  });
  test.each(invalidSegment)('invalid: %s', (token) => {
    data = initParserData(token, { strict: false });
    result = parser.parse('segment', token, data);
    expect(result.success).toBe(false);
  });
  test.each(validQuery)('valid: %s', (token) => {
    data = initParserData(token, { strict: false });
    result = parser.parse('query', token, data);
    expect(result.success).toBe(true);
  });
  test.each(invalidQuery)('invalid: %s', (token) => {
    data = initParserData(token, { strict: false });
    result = parser.parse('query', token, data);
    expect(result.success).toBe(false);
  });
});
describe('test atext', () => {
  test.each(validAtoms)('valid atoms: %s', (token) => {
    data = initParserData(token, { strict: false });
    result = parser.parse('atom', token, data);
    expect(result.success).toBe(true);
  });
  test.each(invalidAtoms)('invalid tokens: %s', (token) => {
    data = initParserData(token, { strict: false });
    result = parser.parse('atom', token, data);
    expect(result.success).toBe(false);
  });
});

describe('test SDP field promotion', () => {
  test.each([
    ['v', 'version-field'],
    ['o', 'origin-field'],
    ['s', 'session-name-field'],
    ['i', 'information-field'],
    ['u', 'uri-field'],
    ['e', 'email-field'],
    ['p', 'phone-field'],
    ['c', 'connection-field'],
    ['b', 'bandwidth-field'],
    ['t', 'time-field'],
    ['r', 'repeat-field'],
    ['z', 'zone-field'],
    ['k', 'key-field'],
    ['a', 'attribute-field'],
    ['m', 'media-field'],
  ])('promote %s to %s', (field, expected) => {
    expect(findSdpFieldName(field)).toBe(expected);
  });
  test('invalid field returns undefined', () => {
    expect(findSdpFieldName('x')).toBeUndefined();
  });
});

describe('charsToEscapedString', () => {
  test('escapes backslash and non-ASCII bytes', () => {
    const chars = [65, 92, 66, 233, 255];
    expect(charsToEscapedString(chars, 0, chars.length)).toBe('A\\B\\xE9\\xFF');
  });

  test('escapes control characters and maps tab/newline/carriage-return', () => {
    const chars = [0, 9, 10, 13, 31, 127];
    expect(charsToEscapedString(chars, 0, chars.length)).toBe('\\x00\t\n\r\\x1F\\x7F');
  });

  test('converts selected range only', () => {
    const chars = [88, 65, 233, 90];
    expect(charsToEscapedString(chars, 1, 2)).toBe('A\\xE9');
  });
});

describe('charsToRaw', () => {
  test('returns raw bytes for selected range', () => {
    const chars = [88, 65, 233, 90];
    const out = charsToRaw(chars, 1, 2);
    expect(out.offset).toBe(1);
    expect(out.length).toBe(2);
    expect(Array.from(out.bytes)).toEqual([65, 233]);
  });
});

describe('replaceCommentsWithSpace', () => {
  test('replaces a single comment with one space', () => {
    expect(replaceCommentsWithSpace('abc(def)ghi')).toBe('abc ghi');
  });

  test('replaces a nested comment with one space', () => {
    expect(replaceCommentsWithSpace('abc(def(ghi)jkl)mno')).toBe('abc mno');
  });

  test('replaces multiple comments independently', () => {
    expect(replaceCommentsWithSpace('a(one)b(two)c')).toBe('a b c');
  });

  test('throws on unterminated comment', () => {
    expect(() => replaceCommentsWithSpace('abc(def')).toThrow(
      'unterminated comment starting at index 3',
    );
  });
});

describe('replaceQuotedPairs', () => {
  test('removes the backslash from quoted pairs', () => {
    expect(replaceQuotedPairs('say \\"hello\\" and \\\\ goodbye')).toBe(
      'say "hello" and \\ goodbye',
    );
  });

  test('handles consecutive and non-ASCII quoted characters', () => {
    expect(replaceQuotedPairs('\\a\\b\\\u00e9')).toBe('ab\u00e9');
  });

  test('preserves a trailing backslash', () => {
    expect(replaceQuotedPairs('value\\')).toBe('value\\');
  });

  test('returns an empty string unchanged', () => {
    expect(replaceQuotedPairs('')).toBe('');
  });
});

describe('extractTrailingComment', () => {
  test('extracts trailing parenthesized comment after a space', () => {
    expect(extractTrailingComment('Display Name (comment text)')).toBe('comment text');
  });

  test('returns only the last trailing comment', () => {
    expect(extractTrailingComment(' (xxx) (yyy)')).toBe('yyy');
  });

  test('returns empty string when no trailing comment is present', () => {
    expect(extractTrailingComment('Display Name')).toBe('');
  });

  test('requires a leading space before the opening parenthesis', () => {
    expect(extractTrailingComment('Display Name(comment text)')).toBe('');
  });

  test('handles nested parentheses in trailing comment', () => {
    expect(extractTrailingComment('Display Name (a(b)c)')).toBe('a(b)c');
  });
});
