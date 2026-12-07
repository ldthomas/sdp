import { ids, type AstCallback, utils } from '@ldthomas/apg-esm';
import * as t from './types';
import {
  charsToRaw,
  charsToEscapedString,
  extractTrailingComment,
  parseBigint,
  replaceCommentsWithSpace,
} from './utilities.js';
const charsToString = utils.charsToString;

const version: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    const str = charsToString(chars, phraseIndex, phraseLength);
    const i = str.indexOf('=');
    const len = str.slice(i + 1).trim();
    const no = Number(len);
    if (Number.isNaN(no) || !Number.isInteger(no) || no < 0) {
      const loc = d.lineMap(phraseIndex);
      d.log.fatal('version-field', `version number ${len} is not a positive integer`, loc);
    }
    if (no !== 0) {
      const loc = d.lineMap(phraseIndex);
      d.log.error('version-field', `version number ${no} is not 0`, loc, {
        rule: 'RFC 8866 \xA75.1 Protocol Version. ...This memo defines version 0.',
      });
    }
    d.sdp.v = { version: no, raw: charsToRaw(chars, phraseIndex, phraseLength) };
  }
};
function text(chars: number[], index: number, length: number): { decode: boolean; text: string } {
  let len = length - 2;
  if (chars[index + length - 1] === 13) {
    len -= 1;
  }
  if (chars[index + length - 1] === 10) {
    len -= 1;
    if (chars[index + length - 2] === 13) {
      len -= 1;
    }
  }
  const u8 = new Uint8Array(len);
  for (let i = 0; i < len; i += 1) {
    u8[i] = chars[index + 2 + i];
  }
  let decoder = new TextDecoder('utf-8', { fatal: true });
  let text;
  try {
    text = decoder.decode(u8);
    return { decode: true, text };
  } catch (e) {
    text = charsToEscapedString(chars, index + 2, len);
    return { decode: false, text };
  }
}
const sfield: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    const s = text(chars, phraseIndex, phraseLength);
    if (!s.decode) {
      const loc = d.lineMap(phraseIndex);
      const logger = d.config.strict ? d.log.error : d.log.warning;
      logger('session-name-field', 'field is not valid utf-8', loc, {
        rule: 'RFC 8866: \xA75.3 ... "a=charset:" attribute is not present, "s=" field MUST be UTF-8 encoding',
      });
    }
    d.sdp.s = { sessionName: s.text, raw: charsToRaw(chars, phraseIndex, phraseLength) };
  }
};
const ifield: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    const s = text(chars, phraseIndex, phraseLength);
    if (!s.decode) {
      const loc = d.lineMap(phraseIndex);
      const logger = d.config.strict ? d.log.error : d.log.warning;
      logger('information-field', 'field is not valid utf-8', loc, {
        rule: 'RFC 8866: \xA75.4 ... "a=charset:" attribute is not present, "i=" field MUST be UTF-8 encoding',
      });
    }
    const i: t.InformationField = {
      information: s.text,
      raw: charsToRaw(chars, phraseIndex, phraseLength),
    };
    if (d.sdp.media) {
      const top = d.sdp.media[d.sdp.media.length - 1];
      top.i = i;
      return;
    }
    d.sdp.i = i;
  }
};
const origin: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    d.scratch = {};
    d.sdp.o = {} as t.OriginField;
  } else if (state === ids.SEM_POST) {
    const d = data as t.AstData;
    if (d.sdp.o) {
      d.sdp.o.nettype = d.scratch.nettype;
      d.sdp.o.addrtype = d.scratch.addrtype;
      d.sdp.o.addressType = d.scratch.addressType;
      d.sdp.o.address = d.scratch.address;
      d.sdp.o.raw = charsToRaw(chars, phraseIndex, phraseLength);
    }
  }
};
const username: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    if (d.sdp.o) {
      d.sdp.o.username = charsToEscapedString(chars, phraseIndex, phraseLength);
    }
  }
};
const sessId: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    if (d.sdp.o) {
      d.sdp.o.sessId = Number(charsToString(chars, phraseIndex, phraseLength));
    }
  }
};
const sessVersion: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    if (d.sdp.o) {
      d.sdp.o.sessVersion = Number(charsToString(chars, phraseIndex, phraseLength));
    }
  }
};
const nettype: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    d.scratch.nettype = charsToString(chars, phraseIndex, phraseLength);
  }
};
const addrtype: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    d.scratch.addrtype = charsToString(chars, phraseIndex, phraseLength);
  }
};
const ip4Address: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    d.scratch.addressType = 'IP4-address';
    d.scratch.castType = 'unicast';
    d.scratch.address = charsToEscapedString(chars, phraseIndex, phraseLength);
  }
};
const ip6Addressuni: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    d.scratch.addressType = 'IP6-address';
    d.scratch.castType = 'unicast';
    d.scratch.address = charsToEscapedString(chars, phraseIndex, phraseLength);
  }
};
const ip4: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  return ids.SEM_SKIP;
};
const FQDN: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    d.scratch.addressType = 'FQDN';
    d.scratch.address = charsToEscapedString(chars, phraseIndex, phraseLength);
  }
};
const extnAddr: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    d.scratch.addressType = 'extn-addr';
    d.scratch.address = charsToEscapedString(chars, phraseIndex, phraseLength);
  }
};

const uriField: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    d.scratch = {};
    d.sdp.u = {} as t.SdpUri;
  } else if (state === ids.SEM_POST) {
    const d = data as t.AstData;
    if (d.sdp.u) {
      d.sdp.u.raw = charsToRaw(chars, phraseIndex, phraseLength);
    }
  }
};
const uriref: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_POST) {
    const d = data as t.AstData;
    if (d.sdp.u) {
      d.sdp.u.uri = charsToString(chars, phraseIndex, phraseLength);
      if (d.scratch.scheme) d.sdp.u.scheme = d.scratch.scheme;
      if (d.scratch.userinfo) d.sdp.u.userinfo = d.scratch.userinfo;
      if (d.scratch.host) d.sdp.u.host = d.scratch.host;
      if (d.scratch.hostType) d.sdp.u.hostType = d.scratch.hostType;
      if (d.scratch.port) d.sdp.u.port = d.scratch.port;
      d.sdp.u.path = d.scratch.path;
      if (d.scratch.query) d.sdp.u.query = d.scratch.query;
      if (d.scratch.fragment) d.sdp.u.fragment = d.scratch.fragment;
    }
  }
};
const scheme: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    d.scratch.scheme = charsToString(chars, phraseIndex, phraseLength);
  }
};
const regname: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    d.scratch.host = charsToString(chars, phraseIndex, phraseLength);
    d.scratch.hostType = 'reg-name';
  }
};
const ipv4host: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    d.scratch.host = charsToString(chars, phraseIndex, phraseLength);
    d.scratch.hostType = 'ipv4';
  }
};
const ipv6address: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    d.scratch.host = charsToString(chars, phraseIndex, phraseLength);
    d.scratch.hostType = 'ipv6';
  }
};
const ipvfuture: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    d.scratch.host = charsToString(chars, phraseIndex, phraseLength);
    d.scratch.hostType = 'ipvFuture';
  }
};
const port: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    d.scratch.port = Number(charsToString(chars, phraseIndex, phraseLength));
  }
};
const query: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    d.scratch.query = charsToString(chars, phraseIndex, phraseLength);
  }
};
const fragment: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    d.scratch.fragment = charsToString(chars, phraseIndex, phraseLength);
  }
};
const userinfo: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    d.scratch.userinfo = charsToString(chars, phraseIndex, phraseLength);
  }
};
const path: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    if (phraseLength === 0) {
      d.scratch.path = '';
    } else {
      d.scratch.path = charsToString(chars, phraseIndex, phraseLength);
    }
  }
};
const emailField: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    if (!d.sdp.e) {
      d.sdp.e = [];
    }
    d.sdp.e.push({} as t.EmailField);
  } else if (state === ids.SEM_POST) {
    const d = data as t.AstData;
    if (d.sdp.e) {
      const top = d.sdp.e[d.sdp.e.length - 1];
      top.raw = charsToRaw(chars, phraseIndex, phraseLength);
    }
  }
};
const displayName: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    if (d.sdp.e) {
      const top = d.sdp.e[d.sdp.e.length - 1];
      top.displayName = charsToEscapedString(chars, phraseIndex, phraseLength);
    }
  }
};
const local: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    d.scratch = {};
  } else if (state === ids.SEM_POST) {
    const d = data as t.AstData;
    if (d.sdp.e) {
      const top = d.sdp.e[d.sdp.e.length - 1];
      top.local = d.scratch.text;
    }
  }
};
const dotAtomText: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    d.scratch.text = charsToString(chars, phraseIndex, phraseLength);
  }
};
function removeQuotedPairs(chars: number[], index: number, len: number): number[] {
  let out = [];
  for (let i = index; i < index + len; i++) {
    if (chars[i] === 92 && i + 1 < index + len) {
      i++;
    }
    out.push(chars[i]);
  }
  return out;
}
const localQuotedString: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    const out = removeQuotedPairs(chars, phraseIndex, phraseLength);
    d.scratch.text = charsToEscapedString(out);
  }
};
const obsLocalPart: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    d.scratch.dots = [];
  } else if (state === ids.SEM_POST) {
    const d = data as t.AstData;
    d.scratch.text = d.scratch.dots.join('.');
    d.log.info('local-part', 'obsolete syntax, obs-local-part, found', d.lineMap(phraseIndex), {
      rule: 'RFC 5322 \xA74. Obsolete Syntax. ...MUST be accepted and parsed by a conformant receiver',
    });
  }
};
const atomText: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    d.scratch.dots.push(charsToString(chars, phraseIndex, phraseLength));
  }
};
const quotedStringContent: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    const out = removeQuotedPairs(chars, phraseIndex, phraseLength);
    d.scratch.dots.push(charsToEscapedString(out));
  }
};
const domain: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    d.scratch = {};
    d.scratch.text = '';
    d.scratch.dots = [];
  } else if (state === ids.SEM_POST) {
    const d = data as t.AstData;
    if (d.sdp.e) {
      const top = d.sdp.e[d.sdp.e.length - 1];
      if (d.scratch.text.length > 0) {
        if (!top.displayName) {
          const comment = extractTrailingComment(d.scratch.text);
          if (comment.length > 0) {
            top.comment = comment;
          }
        }
        top.domain = replaceCommentsWithSpace(d.scratch.text).trim();
      } else if (d.scratch.dots.length > 0) {
        if (!top.displayName) {
          const comment = extractTrailingComment(d.scratch.dots[d.scratch.dots.length - 1]);
          if (comment.length > 0) {
            top.comment = comment;
          }
        }
        const processed = [];
        for (const dot of d.scratch.dots) {
          processed.push(replaceCommentsWithSpace(dot).trim());
        }
        top.domain = processed.join('.');
      } else {
        d.log.fatal('addr-spec', 'no domain text', d.lineMap(phraseIndex));
      }
    }
  }
};
const domainDotAtom: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    const out = removeQuotedPairs(chars, phraseIndex, phraseLength);
    d.scratch.text = charsToEscapedString(out);
  }
};
const domainAtom: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    const out = removeQuotedPairs(chars, phraseIndex, phraseLength);
    d.scratch.dots.push(charsToEscapedString(out));
  }
};
const phoneField: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    if (!d.sdp.p) {
      d.sdp.p = [];
    }
    d.sdp.p.push({} as t.PhoneField);
  } else if (state === ids.SEM_POST) {
    const d = data as t.AstData;
    if (d.sdp.p) {
      const top = d.sdp.p[d.sdp.p.length - 1];
      top.raw = charsToRaw(chars, phraseIndex, phraseLength);
    }
  }
};
const phoneDisplayName: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    if (d.sdp.p) {
      const top = d.sdp.p[d.sdp.p.length - 1];
      top.displayName = charsToEscapedString(chars, phraseIndex, phraseLength).trimEnd();
    }
  }
};
const phoneComment: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    if (d.sdp.p) {
      const top = d.sdp.p[d.sdp.p.length - 1];
      top.comment = charsToEscapedString(chars, phraseIndex, phraseLength);
    }
  }
};
const phone: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    if (d.sdp.p) {
      const top = d.sdp.p[d.sdp.p.length - 1];
      top.phone = charsToEscapedString(chars, phraseIndex, phraseLength).trimEnd();
    }
  }
};
const connection: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    d.scratch = {};
  } else if (state === ids.SEM_POST) {
    const d = data as t.AstData;
    const c = {} as t.ConnectionField;
    c.nettype = d.scratch.nettype;
    c.addrtype = d.scratch.addrtype;
    if (d.scratch.castType) {
      c.castType = d.scratch.castType;
    }
    if (d.scratch.addressType) {
      c.addressType = d.scratch.addressType;
    }
    c.address = d.scratch.address;
    if (Number.isInteger(d.scratch.ttl)) {
      c.ttl = d.scratch.ttl;
    }
    if (Number.isInteger(d.scratch.numaddr)) {
      c.numaddr = d.scratch.numaddr;
    }
    c.raw = charsToRaw(chars, phraseIndex, phraseLength);
    if (d.sdp.media) {
      const top = d.sdp.media[d.sdp.media.length - 1];
      if (!top.c) {
        top.c = [];
      }
      top.c.push(c);
      return;
    }
    if (d.sdp) {
      d.sdp.c = c;
    }
  }
};
const ip4Multicast: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    const address = charsToString(chars, phraseIndex, phraseLength);
    const split = address.split('/');
    d.scratch.address = split[0];
    d.scratch.ttl = Number(split[1]);
    if (split[2]) {
      d.scratch.numaddr = Number(split[2]);
    }
    d.scratch.addressType = 'IP4-multicast';
    d.scratch.castType = 'multicast';
  }
};
const ip6Multicast: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    const address = charsToString(chars, phraseIndex, phraseLength);
    const split = address.split('/');
    d.scratch.address = split[0];
    if (split[1]) {
      d.scratch.numaddr = Number(split[1]);
    }
    d.scratch.addressType = 'IP6-multicast';
    d.scratch.castType = 'multicast';
  }
};
const bandwidth: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    const str = charsToString(chars, phraseIndex, phraseLength);
    const split = str.slice(2).split(':');
    if (!d.sdp.b) {
      d.sdp.b = [];
    }
    const bd = {} as t.BandwidthField;
    bd.type = split[0];
    bd.bandwidth = Number.parseInt(split[1]);
    bd.raw = charsToRaw(chars, phraseIndex, phraseLength);
    if (d.sdp.media) {
      const top = d.sdp.media[d.sdp.media.length - 1];
      if (!top.b) {
        top.b = [];
      }
      top.b.push(bd);
      return;
    }
    d.sdp.b.push(bd);
  }
};
const time: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    if (!d.sdp.time) {
      d.sdp.time = [];
    }
    d.sdp.time.push({} as t.TimeDescription);
  }
};
const timeField: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    if (d.sdp.time) {
      const top = d.sdp.time[d.sdp.time.length - 1];
      const str = charsToString(chars, phraseIndex, phraseLength);
      const split = str.slice(2).split(' ');
      top.t = {} as t.TimeField;
      top.t.start = BigInt(split[0]);
      top.t.stop = BigInt(split[1]);
      top.t.raw = charsToRaw(chars, phraseIndex, phraseLength);
    }
  }
};
const repeatDescription: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    if (d.sdp.time) {
      const top = d.sdp.time[d.sdp.time.length - 1];
      if (!top.repeat) {
        top.repeat = [];
      }
      top.repeat.push({} as t.RepeatDescription);
    }
  }
};
function parseTypedTimeToken(token: string): t.TypedTime | null {
  const match = /^([0-9]+)([dhms])?$/.exec(token);
  if (!match) {
    return null;
  }
  const time = parseBigint(match[1]);
  if (time === null) {
    return null;
  }
  const typedTime: t.TypedTime = { time };
  if (match[2]) {
    typedTime.unit = match[2] as t.TypedTime['unit'];
  }
  return typedTime;
}
function parseSignedTypedTimeToken(token: string): t.TypedTime | null {
  const sign = token.startsWith('-') ? -1n : 1n;
  const core = sign < 0 ? token.slice(1) : token;
  const typedTime = parseTypedTimeToken(core);
  if (typedTime === null) {
    return null;
  }
  if (sign < 0) {
    typedTime.time *= -1n;
  }
  return typedTime;
}
const repeatField: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    if (d.sdp.time) {
      const top = d.sdp.time[d.sdp.time.length - 1];
      if (top.repeat) {
        const topRepeat = top.repeat[top.repeat.length - 1];
        if (!topRepeat.r) {
          topRepeat.r = [] as t.RepeatField[];
        }
        topRepeat.r.push({} as t.RepeatField);
        const toptop = topRepeat.r[topRepeat.r.length - 1];
        const str = charsToString(chars, phraseIndex, phraseLength);
        const split = str.slice(2).trim().split(/\s+/);
        const interval = parseTypedTimeToken(split[0]);
        if (interval === null) {
          d.log.fatal(
            'repeat-field',
            `invalid repeat interval: ${split[0]}`,
            d.lineMap(phraseIndex),
          );
          return;
        }
        toptop.interval = interval;
        const times: t.TypedTime[] = [];
        for (let i = 1; i < split.length; i++) {
          const typedTime = parseTypedTimeToken(split[i]);
          if (typedTime === null) {
            d.log.fatal(
              'repeat-field',
              `invalid typed-time value: ${split[i]}`,
              d.lineMap(phraseIndex),
            );
            return;
          }
          times.push(typedTime);
        }
        toptop.times = times;
        toptop.raw = charsToRaw(chars, phraseIndex, phraseLength);
      }
    }
  }
};
const zoneField: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    if (d.sdp.time) {
      const top = d.sdp.time[d.sdp.time.length - 1];
      if (top.repeat) {
        const topRepeat = top.repeat[top.repeat.length - 1];
        const str = charsToString(chars, phraseIndex, phraseLength);
        const split = str.slice(2).trim().split(/\s+/);
        const z: t.ZoneField = { times: [], raw: charsToRaw(chars, phraseIndex, phraseLength) };
        for (let i = 0; i < split.length; i += 2) {
          const timeToken = BigInt(split[i]);
          const typedTime = parseSignedTypedTimeToken(split[i + 1]);
          if (typedTime === null) {
            d.log.fatal(
              'zone-field',
              `invalid typed-time value: ${split[i + 1]}`,
              d.lineMap(phraseIndex),
            );
            return;
          }
          z.times.push({ time: timeToken, offset: typedTime });
        }
        topRepeat.z = z;
      }
    }
  }
};
const keyField: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    const str = charsToEscapedString(chars, phraseIndex, phraseLength).slice(2).trim();
    d.log.notice('key-field', `key-field ignored: ${str}`, d.lineMap(phraseIndex), {
      rule: 'RFC 8866 \xA75.12. Encryption Keys ("k=") ...MUST discard it if it is received',
    });
  }
};
const attributeField: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    d.scratch = {};
  } else if (state === ids.SEM_POST) {
    const d = data as t.AstData;
    const attr = {} as t.AttributeField;
    attr.name = d.scratch.name;
    if (d.scratch.value) attr.value = d.scratch.value;
    attr.raw = charsToRaw(chars, phraseIndex, phraseLength);
    if (d.sdp.media) {
      const top = d.sdp.media[d.sdp.media.length - 1];
      if (!top.a) {
        top.a = [];
      }
      top.a.push(attr);
      return;
    }
    if (!d.sdp.a) {
      d.sdp.a = [];
    }
    d.sdp.a.push(attr);
  }
};
const attrName: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    d.scratch.name = charsToString(chars, phraseIndex, phraseLength);
  }
};
const attrValue: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    d.scratch.value = charsToEscapedString(chars, phraseIndex, phraseLength);
  }
};
const media: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    if (!d.sdp.media) {
      d.sdp.media = [];
    }
    d.sdp.media.push({} as t.MediaDescription);
  }
};
const mediaField: AstCallback = (state, chars, phraseIndex, phraseLength, data) => {
  if (state === ids.SEM_PRE) {
    const d = data as t.AstData;
    if (d.sdp.media) {
      const top = d.sdp.media[d.sdp.media.length - 1];
      const str = charsToString(chars, phraseIndex, phraseLength).slice(2).trim();
      const split = str.split(' ');
      const m = {} as t.MediaField;
      m.media = split[0];
      const port = split[1].split('/');
      m.port = Number(port[0]);
      if (port[1]) {
        m.portCount = Number(port[1]);
      }
      m.protocol = split[2];
      m.format = [];
      for (let i = 3; i < split.length; i++) {
        m.format.push(split[i]);
      }
      m.raw = charsToRaw(chars, phraseIndex, phraseLength);
      top.m = m;
    }
  }
};
export default {
  'version-field': version,
  'origin-field': origin,
  username,
  'sess-id': sessId,
  'sess-version': sessVersion,
  nettype,
  addrtype,
  'IP4-address': ip4Address,
  'IP6-address-uni': ip6Addressuni,
  FQDN,
  ip4,
  'extn-addr': extnAddr,
  'information-field': ifield,
  'session-name-field': sfield,
  'uri-field': uriField,
  'URI-reference': uriref,
  scheme,
  'reg-name': regname,
  IPv4host: ipv4host,
  IPv6Address: ipv6address,
  IPvFuture: ipvfuture,
  'port-3986': port,
  query,
  fragment,
  userinfo,
  'path-abempty': path,
  'path-absolute': path,
  'path-rootless': path,
  'path-empty': path,
  'path-noscheme': path,
  'email-field': emailField,
  'dispname-address': displayName,
  'local-part': local,
  domain,
  'dot-atom-text': dotAtomText,
  'local-quoted-string-content': localQuotedString,
  'obs-local-part': obsLocalPart,
  'atom-text': atomText,
  'quoted-string-content': quotedStringContent,
  'domain-dot-atom': domainDotAtom,
  'domain-literal': domainDotAtom,
  'domain-atom': domainAtom,
  'phone-field': phoneField,
  'phone-display-name': phoneDisplayName,
  'phone-comment': phoneComment,
  phone,
  'connection-field': connection,
  'IP4-multicast': ip4Multicast,
  'IP6-multicast': ip6Multicast,
  'bandwidth-field': bandwidth,
  'time-description': time,
  'time-field': timeField,
  'repeat-description': repeatDescription,
  'repeat-field': repeatField,
  'zone-field': zoneField,
  'key-field': keyField,
  'attribute-field': attributeField,
  'attribute-name': attrName,
  'attribute-value': attrValue,
  'media-description': media,
  'media-field': mediaField,
};
