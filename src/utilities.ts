import type * as t from './types';

/**
 * Display the SIP parser's result to the console in an organize, readable format,
 * disregards the raw header bytes.
 *
 * @param result = sipParser(input)
 * @param input the SIP message
 *
 * @returns void but displays result to the console.
 */
export function sdpResultToConsole(
  result: t.SdpParserResult,
  input: string | Uint8Array | Uint16Array | Uint32Array | Array<number>,
): void {
  if (input) {
    console.log('\nINPUT');
    const i = normalizeInput(input);
    const s = charsToEscapedString(i);
    console.log(s);
  }
  console.log('\nSUMMARY');
  console.dir(result.summary, { depth: null });
  if (result.events && result.events.length > 0) {
    console.log('\nEVENTS');
    console.log(formatCLI([...result.events]));
  }
  if (result.sdp) {
    console.log('\nFIELDS');
    for (const [key, value] of Object.entries(result.sdp)) {
      // console.log(`${key}: ${value}`);
      console.dir(value);
      console.log(`typeof value: ${typeof value}`);
      console.log(`Array.isArray(value): ${Array.isArray(value)}`);
      if (key === 'time') {
        // TBD
      } else if (key === 'media') {
        // TBD
      } else {
        if (typeof value === 'string') {
          console.dir(value, { depth: null });
        } else if (!Array.isArray(value)) {
          const { raw, ...v } = value;
          const obj = { key: v };
          console.dir(obj, { depth: null });
        } else {
          console.log(`field error: for key ${key} value may not be Array`);
        }
      }
    }
  }
}
export function charsToEscapedString(chars: number[], offset?: number, length?: number): string {
  const beg = !offset || offset < 0 ? 0 : offset;
  const end = !length || length + beg >= chars.length ? chars.length : beg + length;
  const out: string[] = [];
  for (let i = beg; i < end; i++) {
    const code = chars[i] | 0;
    if (code === 9) {
      out.push('\t');
    } else if (code === 10) {
      out.push('\n');
    } else if (code === 13) {
      out.push('\r');
    } else if (code === 92) {
      out.push('\\');
    } else if ((code >= 0 && code <= 31) || code === 127 || code > 127) {
      out.push(`\\x${(code & 0xff).toString(16).toUpperCase().padStart(2, '0')}`);
    } else {
      out.push(String.fromCharCode(code));
    }
  }
  return out.join('');
}

export function charsToRaw(chars: number[], offset: number, length: number): t.RawBytes {
  const beg = !offset || offset < 0 ? 0 : offset;
  const end = !length || length + beg >= chars.length ? chars.length : beg + length;
  const out: t.RawBytes = { offset, length, bytes: new Uint8Array(length) };
  for (let i = beg, j = 0; i < end; i++, j++) {
    out.bytes[j] = chars[i];
  }
  return out;
}

export function parseBigint(input: string): bigint | null {
  try {
    return BigInt(input);
  } catch (e) {
    return null;
  }
}

export function normalizeInput(input: t.ParserInput): Array<number> {
  let arry: Array<number> | null = null;
  if (typeof input === 'string') {
    arry = Array.from(input).map((ch) => ch.codePointAt(0) ?? 0);
  } else if (
    input instanceof Uint8Array ||
    input instanceof Uint16Array ||
    input instanceof Uint32Array
  ) {
    arry = Array.from(input);
  } else if (Array.isArray(input)) {
    arry = input.slice();
  } else {
    throw new Error('input is not a Buffer, Uint8Array, Uint16Array, Uint32Array, Array or string');
  }
  const invalidIndex = arry.findIndex((n) => !Number.isInteger(n) || n < 0 || n > 255);
  if (invalidIndex >= 0) {
    const value = arry[invalidIndex];
    throw new Error(
      `input must be byte values (0-255 integers): input[${invalidIndex}] = ${value}`,
    );
  }
  return arry;
}

export function replaceCommentsWithSpace(value: string): string {
  const out: string[] = [];
  const len = value.length;
  let i = 0;
  while (i < len) {
    const ch = value[i];
    if (ch !== '(') {
      out.push(ch);
      i += 1;
      continue;
    }
    const start = i;
    let depth = 1;
    i += 1;
    while (i < len && depth > 0) {
      const commentCh = value[i];
      if (commentCh === '(') {
        depth += 1;
      } else if (commentCh === ')') {
        depth -= 1;
      }
      i += 1;
    }
    if (depth !== 0) {
      throw new Error(`unterminated comment starting at index ${start}`);
    }
    out.push(' ');
  }
  return out.join('');
}

export function replaceQuotedPairs(value: string): string {
  const out: string[] = [];
  for (let i = 0; i < value.length; i++) {
    if (value[i] === '\\' && i + 1 < value.length) {
      i += 1;
    }
    out.push(value[i]);
  }
  return out.join('');
}

export function extractTrailingComment(value: string): string {
  const end = value.length - 1;
  if (end < 0 || value[end] !== ')') {
    return '';
  }
  let depth = 0;
  for (let i = end; i >= 0; i -= 1) {
    const ch = value[i];
    if (ch === ')') {
      depth += 1;
    } else if (ch === '(') {
      depth -= 1;
      if (depth === 0) {
        if (i === 0 || value[i - 1] !== ' ') {
          return '';
        }
        return value.slice(i + 1, end);
      }
    }
  }
  return '';
}

export function countEventTypes(events: readonly t.ParseEvent[]): {
  fatals: number;
  errors: number;
  warnings: number;
  notices: number;
  infos: number;
} {
  let fatals = 0;
  let errors = 0;
  let warnings = 0;
  let notices = 0;
  let infos = 0;
  if (events.length) {
    events.forEach((event) => {
      switch (event.severity) {
        case 'fatal':
          fatals += 1;
          break;
        case 'error':
          errors += 1;
          break;
        case 'warning':
          warnings += 1;
          break;
        case 'notice':
          notices += 1;
          break;
        case 'info':
          infos += 1;
          break;
      }
    });
  }
  return { fatals, errors, warnings, notices, infos };
}

export function countLineEndings(chars: number[]): t.MessageLines {
  let CRLF = 0;
  let LF = 0;
  let CR = 0;
  let total = 0;
  for (let i = 0; i < chars.length; i++) {
    const current = chars[i];
    if (current === 13) {
      if (i + 1 < chars.length && chars[i + 1] === 10) {
        CRLF++;
        i++;
      } else {
        CR++;
      }
      continue;
    }
    if (current === 10) {
      LF++;
    }
  }
  total = CRLF + LF + CR;
  const last = chars[chars.length - 1];
  if (!(last === 10 || last === 13)) {
    total += 1; // last line has no line ending
  }
  const ret = { total } as t.MessageLines;
  if (CRLF > 0) {
    ret.CRLF = CRLF;
  }
  if (LF > 0) {
    ret.LF = LF;
  }
  if (CR > 0) {
    ret.CR = CR;
  }
  return ret;
}

export function createLineMap(chars: number[]): t.LineMap {
  const lineStarts: number[] = [0];
  if (chars.length === 0) {
    throw new Error(`createLineMap: character array length may not be zero`);
  }
  for (let i = 0; i < chars.length; i++) {
    if (chars[i] === 13) {
      if (i + 1 < chars.length && chars[i + 1] === 10) {
        lineStarts.push(i + 2);
        i++;
      } else {
        lineStarts.push(i + 1);
      }
      continue;
    }

    if (chars[i] === 10) {
      lineStarts.push(i + 1);
    }
  }

  return (index: number): t.LineMapLocation => {
    if (!Number.isInteger(index)) {
      throw new Error(`createLineMap: index must be an integer: ${index}`);
    }
    if (index < 0 || index >= chars.length) {
      throw new RangeError(
        `createLineMap: index out of range: ${index} (valid range: 0-${chars.length - 1})`,
      );
    }
    let low = 0;
    let high = lineStarts.length - 1;
    let lineIndex = 0;
    while (low <= high) {
      const mid = (low + high) >> 1;
      if (lineStarts[mid] <= index) {
        lineIndex = mid;
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }
    return {
      lineNumber: lineIndex + 1,
      lineOffset: index - lineStarts[lineIndex],
    };
  };
}

export function initParserData(sdp: number[], config: t.ParserConfiguration): t.ParserData {
  const obj: t.ParserData = {
    log: createLogger(),
    lineMap: createLineMap(sdp),
    config,
    ip6Builder: { h16: 0, compression: false },
  };
  return obj;
}
export function initAstData(pdata: t.ParserData): t.AstData {
  const obj: t.AstData = {
    log: pdata.log,
    lineMap: pdata.lineMap,
    config: pdata.config,
    displayName: '',
    scratch: {},
    sdp: {} as t.SdpBody,
  };
  return obj;
}
const SDP_FIELD_NAMES: Record<t.SdpFieldLetter, t.SdpFieldName> = {
  v: 'version-field',
  o: 'origin-field',
  s: 'session-name-field',
  i: 'information-field',
  u: 'uri-field',
  e: 'email-field',
  p: 'phone-field',
  c: 'connection-field',
  b: 'bandwidth-field',
  t: 'time-field',
  r: 'repeat-field',
  z: 'zone-field',
  k: 'key-field',
  a: 'attribute-field',
  m: 'media-field',
};
export function findSdpFieldName(field: string): t.SdpFieldName | undefined {
  const promoted = SDP_FIELD_NAMES[field as t.SdpFieldLetter];
  if (promoted === undefined) {
    return undefined;
  }
  return promoted;
}
export function createLogger(): t.Logger {
  const log: t.ParseEvent[] = [];

  const add: t.Logger['add'] = (severity, component, message, location, meta = {}) => {
    log.push({
      ts: Date.now() as t.Timestamp,
      severity,
      component,
      message,
      location,
      ...meta,
    });
  };

  const make =
    (severity: t.Severity) =>
    (component: string, message: string, location: t.LineMapLocation, meta?: t.EventMeta) => {
      add(severity, component, message, location, meta);
      if (severity === 'fatal') {
        throw new Error('fatal error logged');
      }
    };

  return {
    events: () => log,
    add,
    fatal: make('fatal'),
    error: make('error'),
    warning: make('warning'),
    notice: make('notice'),
    info: make('info'),
  };
}

function formatTimestamp(ts: number, line: number, offset: number) {
  const d = new Date(ts);

  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const yyyy = d.getFullYear();

  const HH = String(d.getHours()).padStart(2, '0');
  const MM = String(d.getMinutes()).padStart(2, '0');
  const SS = String(d.getSeconds()).padStart(2, '0');
  const MS = String(d.getMilliseconds()).padStart(3, '0');

  return `${mm}/${dd}/${yyyy}:${HH}:${MM}:${SS}:${MS}(${line}:${offset})`;
}
const COLORS = {
  fatal: '\x1b[91m', // bright red
  error: '\x1b[31m', // red
  warning: '\x1b[33m', // yellow
  notice: '\x1b[36m', // cyan
  info: '\x1b[32m', // green
  debug: '\x1b[90m', // gray
};

const RESET = '\x1b[0m';
function formatLogEntry(entry: t.ParseEvent) {
  const ts = formatTimestamp(entry.ts, entry.location.lineNumber, entry.location.lineOffset);
  const color = COLORS[entry.severity] || '';

  return (
    `${ts} ${color}${entry.severity.toUpperCase()}${RESET} ` +
    `[${entry.component}] ` +
    `: ${entry.message} ` +
    `(rule: ${entry.rule})`
  );
}
function computeColumnWidths(entries: t.ParseEvent[]) {
  let tsW = 0,
    sevW = 0,
    compW = 0;

  for (const e of entries) {
    const ts = formatTimestamp(e.ts, e.location.lineNumber, e.location.lineOffset);
    tsW = Math.max(tsW, ts.length);
    sevW = Math.max(sevW, e.severity.length);
    compW = Math.max(compW, e.component.length);
  }

  return { tsW, sevW, compW };
}
export function formatLogArray(entries: t.ParseEvent[]) {
  return entries.map(formatLogEntry).join('\n');
}
export function formatCLI(entries: t.ParseEvent[]) {
  const { tsW, sevW, compW } = computeColumnWidths(entries);

  return entries
    .map((e) => {
      const ts = formatTimestamp(e.ts, e.location.lineNumber, e.location.lineOffset).padEnd(tsW);
      const sevRaw = e.severity.toUpperCase().padEnd(sevW);
      const sev = `${COLORS[e.severity] || ''}${sevRaw}${RESET}`;
      const comp = e.component.padEnd(compW);

      return `${ts}  ${sev}  ${comp}  ${e.message}`;
    })
    .join('\n');
}
