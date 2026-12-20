/**
 * Constants of the i18n copy-ban contract: the UI prop names whose literal copy the composer
 *  selector bans.
 * @file copy-ban-constants.ts
 */

/** Lists the UI prop names whose literal copy the composer selector bans. */
export const COPY_PROPERTY_NAMES = (
  /^(?:title|description|label|aria-label|alt|placeholder|detail|caption|tagline|current)$/i
)
