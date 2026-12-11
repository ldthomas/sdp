/**
 * Getter functions for easy retrieval of fields from the parsed SDP object.
 * In the documentation below the sdp object will be `sdp` as define from the
 * application code:
 *
 * ```
 * const result = sipParser(input);
 * const sdp = result.sdp
 * ```
 * Getters with singular names will return a single field or `undefined`
 *
 * @packageDocumentation
 */

import * as t from './types';

export function getVersion(sdp: t.SdpBody): t.VersionField | undefined {
  return sdp.v ? sdp.v : undefined;
}
export function getOrigin(sdp: t.SdpBody): t.OriginField | undefined {
  return sdp.o ? sdp.o : undefined;
}
export function getSessionNlame(sdp: t.SdpBody): t.SessionNameField | undefined {
  return sdp.s ? sdp.s : undefined;
}
export function getUri(sdp: t.SdpBody): t.SdpUri | undefined {
  return sdp.u ? sdp.u : undefined;
}
export function getEmails(sdp: t.SdpBody): t.EmailField[] | undefined {
  return sdp.e ? sdp.e : undefined;
}
export function getPhones(sdp: t.SdpBody): t.PhoneField[] | undefined {
  return sdp.p ? sdp.p : undefined;
}
export function getConnection(sdp: t.SdpBody): t.ConnectionField | undefined {
  return sdp.c ? sdp.c : undefined;
}
export function getBandwidths(sdp: t.SdpBody): t.BandwidthField[] | undefined {
  return sdp.b ? sdp.b : undefined;
}
export function getTimes(sdp: t.SdpBody): t.TimeDescription[] | undefined {
  return sdp.time ? sdp.time : undefined;
}
export function getTime(time: t.TimeDescription): t.TimeField | undefined {
  return time.t ? time.t : undefined;
}
export function getRepeats(time: t.TimeDescription): t.RepeatField[] | undefined {
  if (time.repeat) {
    return time.repeat.r;
  }
  return undefined;
}
export function getZone(time: t.TimeDescription): t.ZoneField | undefined {
  if (time.repeat && time.repeat.z) {
    return time.repeat.z;
  }
  return undefined;
}
export function getAttributes(sdp: t.SdpBody): t.AttributeField[] | undefined {
  return sdp.a ? sdp.a : undefined;
}
export function getMedia(sdp: t.SdpBody): t.MediaDescription[] | undefined {
  return sdp.media ? sdp.media : undefined;
}
export function getMediaField(media: t.MediaDescription): t.MediaField | undefined {
  return media.m ? media.m : undefined;
}
export function getMediaInformation(media: t.MediaDescription): t.InformationField | undefined {
  return media.i ? media.i : undefined;
}
export function getMediaConnections(media: t.MediaDescription): t.ConnectionField[] | undefined {
  return media.c ? media.c : undefined;
}
export function getMediaBandwidths(media: t.MediaDescription): t.BandwidthField[] | undefined {
  return media.b ? media.b : undefined;
}
export function getMediaAttributes(media: t.MediaDescription): t.AttributeField[] | undefined {
  return media.a ? media.a : undefined;
}
export function getMediaAttributesByName(
  media: t.MediaDescription,
  name: string,
): t.AttributeField[] | undefined {
  let field = undefined;
  return field;
}
export function getRawBytes(
  field:
    | t.VersionField
    | t.OriginField
    | t.SessionNameField
    | t.InformationField
    | t.SdpUri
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
  let raw = {} as t.RawBytes;
  return raw;
}
export function getBytes(
  field:
    | t.VersionField
    | t.OriginField
    | t.SessionNameField
    | t.InformationField
    | t.SdpUri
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
  let raw = new Uint8Array();
  return raw;
}
