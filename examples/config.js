import { sdpParser } from '../dist/SdpParser.js';
// from node app
// import { sdpParser } from '@ldthomas/sdp';

// NOTES:
// sdpParser() takes an optional configuration object
// config.strict: if true use. performs strict RFC 8866 conformance,
//                if false(default), performs more tolerant parsing
// config.field: if true(default false) parse only a single field
// config.trace: if true(default false) display a trace of the parse to the console

// The email local part has trailing folded white space with nested comments.
// The trailing white space stripped on output.
const description = `Use the parser configuration,
const config = { strict: false, field: true, trace: false }
to parse a single email-field.
Local part of the email address has trailing folded white space with nested comments.
`;
console.log('\nDESCRIPTION');
console.log(description);
const input = `e=local.part  \n\t (nested(comment))@email.com
`;
const config = { strict: false, field: true, trace: false };
const result = sdpParser(input, config);
console.log('\nINPUT');
console.log(input);
console.log('\nSUMMARY');
console.dir(result.summary, { depth: null });
console.log('\nEMAIL FIELD');
console.dir(result.sdp.e[0], { depth: null });
