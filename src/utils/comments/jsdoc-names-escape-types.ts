/**
 * Types of the inline-escape check of `agentsctl/jsdoc-names` (the
 *  `eslint-plugin-jsdoc` `escape-inline-tags` port): the escaping pair of one inline tag
 *  name and the block-description findings.
 * @file jsdoc-names-escape-types.ts
 */

/** One unescaped inline tag of the block description with its line. */
export type BlockTagFinding = {
  /** Block-relative line of the finding. */
  lineIdx: number,

  /** Inline tag name found unescaped. */
  tagName: string,
}

/** Escaping pair of one inline tag name: the at-sign matcher and the description replacer. */
export type EscapeParts = [RegExp, (description: string) => string]

/** Scan input bundle of one description line (the vendor per-line scan arguments). */
export type LineScanInput = {
  /** Findings the scan adds into. */
  findings: BlockTagFinding[],

  /** Block-relative line of the scan. */
  lineIdx: number,

  /** Offset of the line inside the full description text. */
  lineStartOffset: number,

  /** Full description text the ignore detection runs against. */
  normalizedDescription: string,

  /** Line text scanned. */
  text: string,
}
