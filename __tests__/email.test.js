import { sdpParser } from '../dist/SdpParser.js';
const config = { strict: false, field: true, trace: false };

let result;
let input;
let email;
let value;
describe('addr-spec: local-part', () => {
  test('simple', () => {
    email = 'local.part@email.com';
    input = `e=${email}\n`;
    result = sdpParser(input, config).sdp.e[0];
    value = {
      local: 'local.part',
      domain: 'email.com',
    };
    const { raw, ...check } = result;
    expect(check).toStrictEqual(value);
  });
  test('leading: white space', () => {
    email = '     local.part@email.com';
    input = `e=${email}\n`;
    result = sdpParser(input, config).sdp.e[0];
    value = {
      local: 'local.part',
      domain: 'email.com',
    };
    const { raw, ...check } = result;
    expect(check).toStrictEqual(value);
  });
  test('leading: folded white space', () => {
    email = '  \n local.part@email.com';
    input = `e=${email}\n`;
    result = sdpParser(input, config).sdp.e[0];
    value = {
      local: 'local.part',
      domain: 'email.com',
    };
    const { raw, ...check } = result;
    expect(check).toStrictEqual(value);
  });
  test('leading: obsolete folded white space', () => {
    email = '  \n \n \t \r  \r\n local.part@email.com';
    input = `e=${email}\n`;
    result = sdpParser(input, config).sdp.e[0];
    value = {
      local: 'local.part',
      domain: 'email.com',
    };
    const { raw, ...check } = result;
    expect(check).toStrictEqual(value);
  });
  test('leading: commented folded white space', () => {
    email = '  \n (comment (nested))local.part@email.com';
    input = `e=${email}\n`;
    result = sdpParser(input, config).sdp.e[0];
    value = {
      local: 'local.part',
      domain: 'email.com',
    };
    const { raw, ...check } = result;
    expect(check).toStrictEqual(value);
  });
  test('trailing: folded white space', () => {
    email = 'local.part  \n @email.com';
    input = `e=${email}\n`;
    result = sdpParser(input, config).sdp.e[0];
    value = {
      local: 'local.part',
      domain: 'email.com',
    };
    const { raw, ...check } = result;
    expect(check).toStrictEqual(value);
  });
  test('trailing: commented folded white space', () => {
    email = 'local.part  \n\t (nested(comment))@email.com';
    input = `e=${email}\n`;
    result = sdpParser(input, config).sdp.e[0];
    value = {
      local: 'local.part',
      domain: 'email.com',
    };
    const { raw, ...check } = result;
    expect(check).toStrictEqual(value);
  });
  test('leading & trailing: commented folded white space', () => {
    email = ' (foo) \n (bar)   local.part  \n\t (nested(comment))@email.com';
    input = `e=${email}\n`;
    result = sdpParser(input, config).sdp.e[0];
    value = {
      local: 'local.part',
      domain: 'email.com',
    };
    const { raw, ...check } = result;
    expect(check).toStrictEqual(value);
  });
  test('quoted: quoted local-part', () => {
    email = ' (foo) \n (bar)   "quoted \\"-\\" \u0001\u0008"  \n\t (nested(comment))@email.com';
    input = `e=${email}\n`;
    result = sdpParser(input, config).sdp.e[0];
    value = {
      local: 'quoted "-" \\x01\\x08',
      domain: 'email.com',
    };
    const { raw, ...check } = result;
    expect(check).toStrictEqual(value);
  });
  test('obsolete: obs-local-part', () => {
    email = '  word  .  "quoted\\"-\\"text and \x1f"   @email.com';
    input = `e=${email}\n`;
    result = sdpParser(input, config).sdp.e[0];
    value = {
      local: 'word.quoted"-"text and \\x1F',
      domain: 'email.com',
    };
    const { raw, ...check } = result;
    expect(check).toStrictEqual(value);
  });
});
describe('addr-spec: domain', () => {
  test('simple', () => {
    email = 'local.part@email.com';
    input = `e=${email}\n`;
    result = sdpParser(input, config).sdp.e[0];
    value = {
      local: 'local.part',
      domain: 'email.com',
    };
    const { raw, ...check } = result;
    expect(check).toStrictEqual(value);
  });
  test('white space', () => {
    email = 'local.part@  \n  email.com  \r\n\t ';
    input = `e=${email}\n`;
    result = sdpParser(input, config).sdp.e[0];
    value = {
      local: 'local.part',
      domain: 'email.com',
    };
    const { raw, ...check } = result;
    expect(check).toStrictEqual(value);
  });
  test('literal', () => {
    email = 'local.part@  (pre) \n [literal \"quote\"\n text ]   ';
    input = `e=${email}\n`;
    result = sdpParser(input, config).sdp.e[0];
    value = {
      local: 'local.part',
      domain: '[literal "quote"\n text ]',
    };
    const { raw, ...check } = result;
    expect(check).toStrictEqual(value);
  });
  test('obsolete', () => {
    email = 'local.part@  foo . bar .baz ';
    input = `e=${email}\n`;
    result = sdpParser(input, config).sdp.e[0];
    value = {
      local: 'local.part',
      domain: 'foo.bar.baz',
    };
    const { raw, ...check } = result;
    expect(check).toStrictEqual(value);
  });
});
describe('addr-spec: display', () => {
  test('display name with spaces', () => {
    email = 'Alice B. Tokless <local.part@email.com>';
    input = `e=${email}\n`;
    result = sdpParser(input, config).sdp.e[0];
    value = {
      displayName: 'Alice B. Tokless',
      local: 'local.part',
      domain: 'email.com',
    };
    const { raw, ...check } = result;
    expect(check).toStrictEqual(value);
  });
  test('trailing comment', () => {
    email = 'local.part@email.com (xyz) (trailing comment)';
    input = `e=${email}\n`;
    result = sdpParser(input, config).sdp.e[0];
    value = {
      comment: 'trailing comment',
      local: 'local.part',
      domain: 'email.com',
    };
    const { raw, ...check } = result;
    expect(check).toStrictEqual(value);
  });
});
