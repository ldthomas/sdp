import { ids, ParserCallback, utils } from '@ldthomas/apg-esm';
import * as t from './types';
const charsToString = utils.charsToString;

const versionField: ParserCallback = (sysData, chars, phraseIndex, data) => {
  if (sysData.state === ids.MATCH) {
    const d = data as t.ParserData;
  }
};
function ipv4DigitToNumber(chars: number[], beg: number, len: number): number {
  let digit = chars[beg] - 48;
  for (let i = 1; i < len; i++) {
    digit = 10 * digit + chars[beg + i] - 48;
  }
  return digit;
}
const ipv4Digit: ParserCallback = (sysData, chars, phraseIndex, data) => {
  if (sysData.state === ids.MATCH) {
    // decimal-uchar must be 0-255; leading zeroes allowed
    // ABNF grammar resticts to 1-3 non-zero digits, no need to check that here
    const digit = ipv4DigitToNumber(chars, phraseIndex, sysData.phraseLength);
    if (digit > 255) {
      sysData.state = ids.NOMATCH;
      sysData.phraseLength = 0;
    }
  }
};
const b1: ParserCallback = (sysData, chars, phraseIndex, data) => {
  if (sysData.state === ids.MATCH) {
    // decimal-uchar must be < 224>; leading zeroes allowed
    const digit = ipv4DigitToNumber(chars, phraseIndex, sysData.phraseLength);
    if (digit >= 224) {
      sysData.state = ids.NOMATCH;
      sysData.phraseLength = 0;
    }
  }
};
const m1: ParserCallback = (sysData, chars, phraseIndex, data) => {
  if (sysData.state === ids.MATCH) {
    // decimal-uchar must be 224 <= m1 <= 239; leading zeroes allowed
    const digit = ipv4DigitToNumber(chars, phraseIndex, sysData.phraseLength);
    if (digit < 224 || digit > 239) {
      sysData.state = ids.NOMATCH;
      sysData.phraseLength = 0;
    }
  }
};
const IP6: ParserCallback = (sysData, chars, phraseIndex, data) => {
  if (sysData.state === ids.ACTIVE) {
    const d = data as t.ParserData;
    d.ip6Builder = { h16: 0, compression: false };
  } else if (sysData.state === ids.MATCH) {
    const d = data as t.ParserData;
    let test = false;
    let msg = '';
    if (d.ip6Builder.compression) {
      if (d.ip6Builder.h16 > 7) {
        test = true;
        msg = `IP6-address with compression has more than 7 4-byte digits ${d.ip6Builder.h16}`;
      }
    } else {
      if (d.ip6Builder.h16 !== 8) {
        test = true;
        msg = `IP6-address with no compression does not have exactly 8 4-byte digits ${d.ip6Builder.h16}`;
      }
    }
    if (test) {
      sysData.state = ids.NOMATCH;
      sysData.phraseLength = 0;
      const loc = d.lineMap(phraseIndex);
      const logger = d.config.strict ? d.log.fatal : d.log.error;
      logger('IP6-address', msg, loc);
    }
  }
};
const h16: ParserCallback = (sysData, chars, phraseIndex, data) => {
  if (sysData.state === ids.MATCH) {
    const d = data as t.ParserData;
    d.ip6Builder.h16 += 1;
  }
};
const ip4: ParserCallback = (sysData, chars, phraseIndex, data) => {
  if (sysData.state === ids.MATCH) {
    const d = data as t.ParserData;
    d.ip6Builder.h16 += 2;
  }
};
const form2: ParserCallback = (sysData, chars, phraseIndex, data) => {
  if (sysData.state === ids.ACTIVE) {
    const d = data as t.ParserData;
    d.ip6Builder.h16 = 0;
  } else if (sysData.state === ids.MATCH) {
    const d = data as t.ParserData;
    d.ip6Builder.compression = true;
  }
};
const ip6Multicast: ParserCallback = (sysData, chars, phraseIndex, data) => {
  if (sysData.state === ids.MATCH) {
    const d = data as t.ParserData;
    const addr = charsToString(chars, phraseIndex, sysData.phraseLength);
    const first = addr[0].toUpperCase() + addr[1].toUpperCase();
    if (first !== 'FF') {
      sysData.state = ids.NOMATCH;
      sysData.phraseLength = 0;
    }
  }
};

// 'IP4-address': ipv4Address,
export default {
  'decimal-uchar': ipv4Digit,
  'IP6-address': IP6,
  IPv6address: IP6,
  'IP6-multicast': ip6Multicast,
  m1,
  b1,
  ip4,
  IP41: ip4,
  h16: h16,
  h16c: h16,
  h16cc: h16,
  h16nc: h16,
  form2,
  form22: form2,
};
