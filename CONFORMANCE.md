# RFC 8866 ABNF Grammar and APG-Specific Modifications

## Scope and provenance

The preserved, unmodified source grammar is
[src/sdp-grammar-original.txt](src/sdp-grammar-original.txt). In the repository this is the
canonical original grammar baseline. It is a single ABNF assembly built from the relevant normative
text in:

- RFC 8866: Session Description Protocol (SDP)
- RFC 3986: Uniform Resource Identifier (URI): Generic Syntax
- RFC 5234: Augmented BNF for Syntax Specifications
- RFC 5322: Internet Message Format

The grammar intentionally remains source-of-truth and is never edited in place. Any parser-oriented
adjustments are kept in [src/sdp-grammar.txt](src/sdp-grammar.txt), the APG-managed grammar used to
generate the grammar object. The APG version preserves the original rule names wherever practical,
and when the same rule name is defined in more than one RFC, conflicting definitions are renamed in
a way that preserves the original semantics while removing ambiguity. Every such change is annotated
directly in the ABNF comments next to the affected rule.

Additionally, the ABNF assembly has been stripped of all unreferenced rules (over 50 in all) by
regressivly running the APG generator with the `--display-rule-dependencies` option until no
unreferenced rules remained.

## Why the grammar was adapted for APG

The APG generator is stricter than a plain ABNF reader in a few important ways:

1. Character-set rewrites improve parser efficiency and reduce backtracking.
2. Grammar restructuring accommodates APG left-most-first choice and greedy repetition behavior.
3. Positive and negative look-ahead operators are used where the rule boundary is otherwise
   ambiguous.
4. Semantic callbacks enforce numeric and field-count constraints that are difficult or impossible
   to express cleanly in plain ABNF.

These are not editorial changes to the normative grammar; they are parser-compatibility adjustments
that preserve the underlying RFC requirements while allowing APG to build a deterministic grammar
object and parser.

## Callback functions

In some cases a rule, such as `IP6-address`, is difficult or impossible to express in strict ABNF
that APG can process. In such cases callback functions are attached to the rules to perform phrase
matching semantically. The file [src/parser-callbacks.ts](src/parser-callbacks.ts) contains all such
functions. The AST callback functions are all in [src/ast-callbacks.ts](src/ast-callbacks.ts). All
phrases on the AST are syntactically correct, and it is here that they are translated into the
`SdpBody` structure.

## APG-specific grammar changes

The working grammar is intentionally not a literal, line-for-line copy of the RFC text. Only the
minimum APG-compatible adjustments required to keep the results complete, deterministic, and
parser-friendly are made. The following changes are explicitly noted in comments in the grammar
source.

Additionally, many single-character, non-alphanumeric literal strings are rewritten as their
case-sensitive equivalents, for example `"?" → %s"?"`. Although these forms are ABNF-equivalent, APG
generates a literal string operator for the former and a binary string operator, `%d63`, for the
latter. The binary form is processed slightly more efficiently because it avoids unnecessary case
checking.

| Rule                                                                      | Change type<sup>&dagger;</sup>                  | Reason                                                                                                       | Test Suite(\_\_tests\_\_ directory) |
| ------------------------------------------------------------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ----------------------------------- |
| `FWS`                                                                     | 3. Syntactic predicates                         | separates FWS from obs-FWS                                                                                   | `email.test.js`                     |
| `address-and-comment`                                                     | 4. Semantic validation                          | deleted syntactially, comment will be recovered semantically <sup>&Dagger;</sup>                             | `email.test.js`                     |
| `dispname-and-address`, `email-safe-ns`                                   | 3. & 5. context and syntactic predicate         | prevents greedy consumption of spaces before `<`                                                             | `email.test.js`                     |
| `email-address`                                                           | 2. Grammar restructuring                        | syntactically ambiguous                                                                                      | `email.test.js`                     |
| `local-part`                                                              | 3. Syntactic predicates                         | prevent partial overlapping of obs-local-part accomodation                                                   | `email.test.js`                     |
| `local-quoted-string` , `local-quoted-string-content`                     | 5. Renaming for context identification.         | quoted string only in local-part                                                                             | `email.test.js`                     |
| `obs-domain`, `domain-atom`                                               | 5. Remaining for context identification         | separates obs-domain from obs-local-part                                                                     | `email.test.js`                     |
| `quoted-string`, `quoted-string-content`                                  | 5. Renaming for context identification.         | locate the string being quoted                                                                               | `email.test.js`                     |
| `IP6-address-uni`, `IP6-address-multi`                                    | 5. Renaming for context                         | Separate uincast and multcast contexts                                                                       | `fields.test.js`                    |
| `key-type`                                                                | 6. Grammar rewrite                              | RFC 8866 requires parsers to ignore the key-field                                                            | `fields.test.js`                    |
| `origin-field`,`connection-address`,`unicast-address`,`multicast-address` | 2. Grammar restructuring                        | factor out common alternatives FQDN & extn-addr                                                              | `fields.test.js`                    |
| `decimal-uchar`, `b1`, `m1`                                               | 4. Semantic validation                          | Enforce numeric range constraint (`0-255`), `(0-223)`,`(224-239)`                                            | `ipv.test.js`                       |
| `FQDN`                                                                    | 3. Syntactic predicates                         | Ensures that FQDN is always followed by CRLF                                                                 | `ipv.test.js`                       |
| `IP4-address`                                                             | 4. Semantic validation                          | Enforce numeric range constraint `(0.0.0.0 - 224.225.225.225`)                                               | `ipv.test.js`                       |
| `IP6-address`                                                             | 2. Grammar restructuring                        | Accommodate APG priority choice and greedy repetition behavior in the IPv6 alternatives                      | `ipv.test.js`                       |
| `IP6-address`, `IPv6address`                                              | 2-4. Mixed                                      | Enforce the correct number of 4-byte address fields                                                          | `ipv.test.js`                       |
| `ipv6form3`                                                               | 3. Negative lookahead                           | Distinguish hexadecimal groups from dotted-decimal IPv4 tail segments and avoid ambiguous capture boundaries | `ipv.test.js`                       |
| `token-char`, `sub-delims`, `atext`                                       | 1. Character-set rewrite                        | Improve APG processing efficiency by replacing literal strings with binary string equivalents                | `strings.test.js`                   |
| `IPv4host`                                                                | 3. & 5. Mixed                                   | Prevent failure when reg-name begins with IPv4 addreass                                                      | `uri.test.js`                       |
| `path-empty`                                                              | 1. Character-set rewrite; grammar clarification | Use the APG convention of `""` for explicit empty string                                                     | `uri.test.js`                       |

<sup>*</sup> Change types:

1. Character set rewrites to improve APG parsing efficiency.
2. Grammar restructuring to accommodate APG disambiguation rules, especially left-most-first
   alternative selection and greedy repetition.
3. Syntactic predicates (positive and negative lookahead), required for phrase-boundary recognition
   in APG parsing.
4. Semantic validation using parser callbacks for constraints that are difficult to express directly
   in ABNF.
5. Renaming for context identification.
6. Grammar rewrite to accommodate RFC 8866 specification modifications to ABNF syntax.

<sup>&Dagger;</sup> As written there is no syntactic boundary between the address and the comment.
Therefore, the syntax for `address-and-comment` is simply deleted and the comment, if present, is
extracted semantically.

## Representative test categories

The conformance suite validates the following rule families:

- Valid SDP document parsing
- Invalid or truncated required fields
- Field ordering and optional-field handling
- IPv4 and IPv6 address acceptance/rejection
- FQDN and URI validation
- RFC 5322 mailbox and email-safe characters
- Numeric range enforcement
- APG-specific ambiguity and boundary cases
- AST construction for nested SDP sections and media blocks

## Notes on the canonical source and parser development

The original grammar remains the normative baseline:
[src/sdp-grammar-original.txt](src/sdp-grammar-original.txt). The generated parser grammar is an
implementation artifact derived from that grammar for APG consumption. The project does not treat
parser-specific rewrites as a replacement for the original standard text; rather, they are
compatibility shims that preserve the standard semantics while making the grammar executable by the
APG generator.

This keeps the implementation auditable: the exact RFC source remains available, and the
APG-specific differences are explicitly annotated in place so that future maintenance can
distinguish standard requirements from parser adaptation work.
