export type ParserInput = string | number[] | Uint8Array | Uint16Array | Uint32Array;
export type LineMapLocation = { lineNumber: number; lineOffset: number };
export type LineMap = (index: number) => LineMapLocation;
export type MessageLines = {
  total: number;
  CRLF?: number;
  LF?: number;
  CR?: number;
};
export type SummaryEventCounts = Partial<Record<Severity, number>>;
export type SdpFieldLetter =
  'v' | 'o' | 's' | 'i' | 'u' | 'e' | 'p' | 'c' | 'b' | 't' | 'r' | 'z' | 'k' | 'a' | 'm';
export type SdpFieldName =
  | 'version-field'
  | 'origin-field'
  | 'session-name-field'
  | 'information-field'
  | 'uri-field'
  | 'email-field'
  | 'phone-field'
  | 'connection-field'
  | 'bandwidth-field'
  | 'time-field'
  | 'repeat-field'
  | 'zone-field'
  | 'key-field'
  | 'attribute-field'
  | 'media-field';
export type SummaryBlock = {
  valid: 'YES' | 'NO';
  events?: SummaryEventCounts;
  fieldsParsed: number;
  characters: number;
  lines: MessageLines;
  durationMs: number;
};
export type SdpParserResult = {
  summary?: SummaryBlock;
  events?: readonly ParseEvent[];
  error?: string;
  sdp?: SdpBody;
};
export type RawBytes = {
  offset: number;
  length: number;
  bytes: Uint8Array;
};

// Branded timestamp for safety
export type Timestamp = number & { readonly __brand: 'Timestamp' };

export type ParserConfiguration = {
  strict: boolean; // if true, message must be RFC 3261 compliant, syntax and semantics
  field: boolean; // if true, parse individual fields
  trace: boolean; // if true, dump a trace of the parse to the console
};
export type IP6Builder = {
  h16: number;
  compression: boolean;
};
export type BasicData = {
  log: Logger;
  lineMap: LineMap;
  config: ParserConfiguration;
};
export type ParserData = BasicData & {
  ip6Builder: IP6Builder;
};
export type AstData = BasicData & {
  sdp: SdpBody;
  displayName: string;
  scratch: any;
};

//-----------PARSER LOGGER-----------------------------------
// Severity levels tuned for SIP parser logging
export type Severity = 'fatal' | 'error' | 'warning' | 'notice' | 'info';

// Optional metadata for RFC references, expected values, etc.
export interface EventMeta {
  rule?: string; // e.g., "RFC 3261 §20.8"
  expected?: unknown; // expected value or shape
  actual?: unknown; // actual value encountered
  normalization?: unknown; // details about normalization
  [key: string]: unknown; // extensible
}

// The core event structure. Metadata fields are flattened onto the event.
export type ParseEvent = EventMeta & {
  ts: Timestamp; // epoch ms
  severity: Severity; // error, warning, info, etc.
  component: string; // "Via", "From", "SDP", "CSeq"
  location: LineMapLocation; // the line number & character offset
  message: string; // human-readable description
  value?: string; // raw header or token
};
export interface Logger {
  events: () => ReadonlyArray<ParseEvent>;
  add: (
    severity: Severity,
    component: string,
    message: string,
    location: LineMapLocation,
    meta?: EventMeta,
  ) => void;

  // Convenience helpers (omit the `severity` parameter)
  fatal: (component: string, message: string, location: LineMapLocation, meta?: EventMeta) => void;
  error: (component: string, message: string, location: LineMapLocation, meta?: EventMeta) => void;
  warning: (
    component: string,
    message: string,
    location: LineMapLocation,
    meta?: EventMeta,
  ) => void;
  notice: (component: string, message: string, location: LineMapLocation, meta?: EventMeta) => void;
  info: (component: string, message: string, location: LineMapLocation, meta?: EventMeta) => void;
}
export type UriField = {
  uri: string;
  scheme?: string;
  userinfo?: string;
  host: string;
  hostType: 'reg-name' | 'ipv4' | 'ipv6' | 'ipvFuture';
  port?: number;
  path?: string;
  query?: string;
  fragment?: string;
  raw: RawBytes;
};

//-----------SDP DESCRIPTION--------------------------
export type SdpBody = {
  v?: VersionField;
  o?: OriginField;
  s?: SessionNameField;
  i?: InformationField;
  u?: UriField;
  e?: EmailField[];
  p?: PhoneField[];
  c?: ConnectionField;
  b?: BandwidthField[];
  time?: TimeDescription[];
  k?: string;
  a?: AttributeField[];
  media?: MediaDescription[];
};
export type VersionField = {
  version: number;
  raw: RawBytes;
};
export type SessionNameField = {
  sessionName: string;
  raw: RawBytes;
};
export type InformationField = {
  information: string;
  raw: RawBytes;
};
export type MediaDescription = {
  m: MediaField;
  i?: InformationField;
  c?: ConnectionField[];
  b?: BandwidthField[];
  k?: string;
  a?: AttributeField[];
};
export type OriginField = {
  username: string;
  sessId: number;
  sessVersion: number;
  nettype: string;
  addrtype: string;
  address: string;
  addressType: 'IP4-address' | 'IP6-address' | 'FQDN' | 'extn-addr';
  raw: RawBytes;
};
export type EmailField = {
  local: string;
  domain: string;
  displayName?: string;
  comment?: string;
  raw: RawBytes;
};
export type PhoneField = {
  phone: string;
  displayName?: string;
  comment?: string;
  raw: RawBytes;
};
export type ConnectionField = {
  nettype: string;
  addrtype: string;
  address: string;
  ttl?: number;
  numaddr?: number;
  castType?: 'unicast' | 'multicast';
  addressType:
    'IP4-address' | 'IP6-address' | 'IP4-multicast' | 'IP6-multicast' | 'FQDN' | 'extn-addr';
  raw: RawBytes;
};
export type BandwidthField = {
  type: string;
  bandwidth: number;
  raw: RawBytes;
};
export type TimeDescription = {
  t: TimeField;
  repeat?: RepeatDescription;
};
export type RepeatDescription = {
  r: RepeatField[];
  z?: ZoneField;
};
export type TimeField = {
  start: bigint;
  stop: bigint;
  raw: RawBytes;
};
export type RepeatField = {
  interval: TypedTime;
  times: TypedTime[];
  raw: RawBytes;
};
export type TypedTime = {
  time: bigint;
  unit?: 'd' | 'h' | 'm' | 's';
};
export type ZoneField = {
  times: ZoneAdjustment[];
  raw: RawBytes;
};
export type ZoneAdjustment = {
  time: bigint;
  offset: TypedTime;
};
export type AttributeField = {
  name: string;
  value?: string;
  raw: RawBytes;
};
export type MediaField = {
  media: string;
  port: number;
  portCount?: number;
  protocol: string;
  format: string[];
  raw: RawBytes;
};
