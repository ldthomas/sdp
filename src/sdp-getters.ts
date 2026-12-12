/**
 * Getter functions for easy retrieval of fields from the parsed SDP object.
 * In the documentation below the sdp object will be `sdp` as defined in the
 * application code:
 *
 * ```
 * const result = sipParser(input);
 * const sdp = result.sdp
 * ```
 * Getters with singular names will return a single field or `undefined`.
 * Getters with plural names will return an array or `undefined`.
 * For fields that can occur multiple times an array of fields is returned
 * even is there is only one field.
 * In the case of `time` and `media`
 * an array of descriptions is returened even if there is only one description.
 *
 * @packageDocumentation
 */

import type * as t from './types.js';

/**
 * Returns the session-level `v=` field.
 *
 * @param sdp Parsed SDP body.
 * @returns SDP version field if present.
 */
export function getVersion(sdp: t.SdpBody): t.VersionField | undefined {
  return sdp && sdp.v ? sdp.v : undefined;
}
/**
 * Returns the session-level `o=` field.
 *
 * @param sdp Parsed SDP body.
 * @returns SDP origin field if present.
 */
export function getOrigin(sdp: t.SdpBody): t.OriginField | undefined {
  return sdp && sdp.o ? sdp.o : undefined;
}
/**
 * Returns the session-level `s=` field.
 *
 * @param sdp Parsed SDP body.
 * @returns SDP session-name field if present.
 */
export function getSessionName(sdp: t.SdpBody): t.SessionNameField | undefined {
  return sdp && sdp.s ? sdp.s : undefined;
}
/**
 * Returns the session-level `i=` field.
 *
 * @param sdp Parsed SDP body.
 * @returns SDP information field if present.
 */
export function getInformation(sdp: t.SdpBody): t.InformationField | undefined {
  return sdp && sdp.i ? sdp.i : undefined;
}
/**
 * Returns the session-level `u=` field.
 *
 * @param sdp Parsed SDP body.
 * @returns SDP URI field if present.
 */
export function getUri(sdp: t.SdpBody): t.UriField | undefined {
  return sdp && sdp.u ? sdp.u : undefined;
}
/**
 * Returns all session-level `e=` fields.
 *
 * @param sdp Parsed SDP body.
 * @returns Array of email fields if present.
 */
export function getEmails(sdp: t.SdpBody): t.EmailField[] | undefined {
  return sdp && sdp.e ? sdp.e : undefined;
}
/**
 * Returns all session-level `p=` fields.
 *
 * @param sdp Parsed SDP body.
 * @returns Array of phone fields if present.
 */
export function getPhones(sdp: t.SdpBody): t.PhoneField[] | undefined {
  return sdp && sdp.p ? sdp.p : undefined;
}
/**
 * Returns the session-level `c=` field.
 *
 * @param sdp Parsed SDP body.
 * @returns Array of connection field if present.
 */
export function getConnection(sdp: t.SdpBody): t.ConnectionField | undefined {
  return sdp && sdp.c ? sdp.c : undefined;
}
/**
 * Returns all session-level `b=` fields.
 *
 * @param sdp Parsed SDP body.
 * @returns Array of bandwidth fields if present.
 */
export function getBandwidths(sdp: t.SdpBody): t.BandwidthField[] | undefined {
  return sdp && sdp.b ? sdp.b : undefined;
}
/**
 * Returns all `time` descriptions.
 *
 * @param sdp Parsed SDP body.
 * @returns Array of time descriptions if present.
 */
export function getTimes(sdp: t.SdpBody): t.TimeDescription[] | undefined {
  return sdp && sdp.time ? sdp.time : undefined;
}
/**
 * Returns the `t=` field from one time description.
 *
 * @param time Time description object.
 * @returns Time field if present.
 */
export function getTime(time: t.TimeDescription): t.TimeField | undefined {
  return time.t ? time.t : undefined;
}
/**
 * Returns all `r=` fields from one time description.
 *
 * @param time Time description object.
 * @returns Array of repeat fields if present.
 */
export function getRepeats(time: t.TimeDescription): t.RepeatField[] | undefined {
  if (time && time.repeat) {
    return time.repeat.r;
  }
  return undefined;
}
/**
 * Returns the `z=` field from one time description.
 *
 * @param time Time description object.
 * @returns Zone field if present.
 */
export function getZone(time: t.TimeDescription): t.ZoneField | undefined {
  if (time && time.repeat && time.repeat.z) {
    return time.repeat.z;
  }
  return undefined;
}
/**
 * Returns all session-level `a=` fields.
 *
 * @param sdp Parsed SDP body.
 * @returns Array of attribute fields if present.
 */
export function getAttributes(sdp: t.SdpBody): t.AttributeField[] | undefined {
  return sdp && sdp.a ? sdp.a : undefined;
}
/**
 * Returns session-level `a=` fields matching a name.
 *
 * @param sdp Parsed SDP body.
 * @param name Attribute name to match.
 * @returns Matching attributes, or `undefined` if none.
 */
export function getAttributesByName(sdp: t.SdpBody, name: string): t.AttributeField[] | undefined {
  if (!(sdp && sdp.a)) {
    return undefined;
  }
  const ret: t.AttributeField[] = [];
  for (const a of sdp.a) {
    if (a.name === name) {
      ret.push(a);
    }
  }
  return ret.length > 0 ? ret : undefined;
}
/**
 * Returns all media descriptions (`m=` blocks).
 *
 * @param sdp Parsed SDP body.
 * @returns Array of media descriptions if present.
 */
export function getMedia(sdp: t.SdpBody): t.MediaDescription[] | undefined {
  return sdp && sdp.media ? sdp.media : undefined;
}
/**
 * Returns media descriptions where `m.media` matches `name`.
 *
 * @param sdp Parsed SDP body.
 * @param name Media name to match.
 * @returns Array of matching media descriptions, or `undefined` if none.
 */
export function getMediaByName(sdp: t.SdpBody, name: string): t.MediaDescription[] | undefined {
  if (!(sdp && sdp.media)) {
    return undefined;
  }
  const ret: t.MediaDescription[] = [];
  for (const member of sdp.media) {
    if (member.m.media === name) {
      ret.push(member);
    }
  }
  return ret.length > 0 ? ret : undefined;
}
/**
 * Returns the `m=` field from one media description.
 *
 * @param media Media description object.
 * @returns Media field if present.
 */
export function getMediaField(media: t.MediaDescription): t.MediaField | undefined {
  return media && media.m ? media.m : undefined;
}
/**
 * Returns the media-level `i=` field.
 *
 * @param media Media description object.
 * @returns Information field if present.
 */
export function getMediaInformation(media: t.MediaDescription): t.InformationField | undefined {
  return media && media.i ? media.i : undefined;
}
/**
 * Returns all media-level `c=` fields.
 *
 * @param media Media description object.
 * @returns Array of connection fields if present.
 */
export function getMediaConnections(media: t.MediaDescription): t.ConnectionField[] | undefined {
  return media && media.c ? media.c : undefined;
}
/**
 * Returns all media-level `b=` fields.
 *
 * @param media Media description object.
 * @returns Array of bandwidth fields if present.
 */
export function getMediaBandwidths(media: t.MediaDescription): t.BandwidthField[] | undefined {
  return media && media.b ? media.b : undefined;
}
/**
 * Returns all media-level `a=` fields.
 *
 * @param media Media description object.
 * @returns Array of attribute fields if present.
 */
export function getMediaAttributes(media: t.MediaDescription): t.AttributeField[] | undefined {
  return media && media.a ? media.a : undefined;
}
/**
 * Returns media-level `a=` fields matching a name.
 *
 * @param media Media description object.
 * @param name Attribute name to match.
 * @returns Array of matching attributes, or `undefined` if none.
 */
export function getMediaAttributesByName(
  media: t.MediaDescription,
  name: string,
): t.AttributeField[] | undefined {
  if (!(media && media.a)) {
    return undefined;
  }
  const ret: t.AttributeField[] = [];
  for (const attr of media.a) {
    if (attr.name === name) {
      ret.push(attr);
    }
  }
  return ret.length > 0 ? ret : undefined;
}
/**
 * Returns the raw byte metadata for a parsed SDP field.
 * Does not include trailing line ending character(s).
 *
 * @param field Parsed SDP field.
 * @returns Raw byte metadata if the field is defined.
 */
export function getRawBytes(
  field:
    | t.VersionField
    | t.OriginField
    | t.SessionNameField
    | t.InformationField
    | t.UriField
    | t.EmailField
    | t.PhoneField
    | t.ConnectionField
    | t.BandwidthField
    | t.TimeField
    | t.RepeatField
    | t.ZoneField
    | t.AttributeField
    | t.MediaField,
): t.RawBytes | undefined {
  return field ? field.raw : undefined;
}
/**
 * Returns the original bytes for a parsed SDP field.
 * Does not include trailing line ending character(s).
 *
 * @param field Parsed SDP field.
 * @returns Raw bytes if the field is defined.
 */
export function getBytes(
  field:
    | t.VersionField
    | t.OriginField
    | t.SessionNameField
    | t.InformationField
    | t.UriField
    | t.EmailField
    | t.PhoneField
    | t.ConnectionField
    | t.BandwidthField
    | t.TimeField
    | t.RepeatField
    | t.ZoneField
    | t.AttributeField
    | t.MediaField,
): Uint8Array | undefined {
  return field ? field.raw.bytes : undefined;
}
