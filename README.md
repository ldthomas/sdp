# An RFC 8866 SDP Parser

`@ldthomas/sdp` is a Session Description Protocol (SDP) parser implementing
[RFC 8866](https://www.rfc-editor.org/rfc/rfc8866). It is written in strictly typed TypeScript.

Install from npm:

```bash
npm install @ldthomas/sdp
```

## Usage

```typescript
import { sdpParser } from '@ldthomas/sdp';

const result = sdpParser(input);
console.dir(result, { depth: null });
```

Getter helpers can be imported as a grouped namespace:

```typescript
import { getters, sdpParser } from '@ldthomas/sdp';

const result = sdpParser(input);
const attributes = getters.getAttributes(result.sdp);
```

`input` may be any of the following:

- JavaScript `string`
- `Uint8Array`
- `Uint16Array`
- `Uint32Array`
- `number[]` containing 8-bit byte values

See the examples in the `examples/` directory for more detailed usage.

## The Result

The parser returns a result object with up to four properties:

- **`summary`** — Parsing summary, including validity, input character count, line count, and
  session duration.
- **`events`** — Informative events generated during parsing, if any.
- **`sdp`** — The parsed SDP session description.
- **`error`** — An error message if an exception occurs during parsing.

## SDP Representation

The parsed session description (`result.sdp`) represents SDP fields as object properties.

- Field properties use the corresponding SDP field abbreviation where applicable.
  - `sdp.v` — Version field
  - `sdp.time` — Time description
  - `sdp.media` — Media descriptions
- Text values are represented as JavaScript strings.
- Numeric values are represented as JavaScript numbers.
- Time values are represented as JavaScript `BigInt` values, including zero (`0n`).

### Raw Field Data

Every field includes a `raw` property that preserves its original representation:

- Offset into the input
- Length
- Original field bytes as a `Uint8Array`

The raw bytes include the original line-ending character(s). This allows applications to access the
original input without reconstructing it from the parsed representation.

For example:

```typescript
const rawVersionField = result.sdp?.v?.raw;
```

## RFC 8866 Grammar and Conformance

The parser grammar is derived from the normative ABNF specifications in RFC 8866 and related RFCs.
Some adaptations are necessary to accommodate APG parsing behavior while preserving the original
grammar's semantics.

See [Grammar and Conformance Notes](CONFORMANCE.md) for details of the original grammar,
APG-specific modifications, semantic validation, and representative test coverage.

## Documentation

API documentation is generated from TypeScript source comments using
[TypeDoc](https://typedoc.org/).

To generate the documentation:

```bash
npm run typedoc
```

The generated documentation is available at:

```text
./documentation/index.html
```
