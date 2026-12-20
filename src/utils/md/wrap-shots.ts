/**
 * Wrap shapes of the markdown family: the mdast position span and the minimal paragraph shape
 *  the translation guard validates. Family functions take these shapes at their boundaries;
 *  rules never see narrower casts.
 * @file wrap-shots.ts
 */

/** Zero-padded position shape of an mdast node. */
export type MdPosition = {
  column: number,
  line: number,
}

/** Span shape of one mdast node: the one-based start and end positions. */
export type WrapPosition = {
  end: MdPosition,
  start: MdPosition,
}

/**
 * Minimal mdast paragraph shape the wrap family needs: the node carries
 *  its `type` discriminator (the ESLint report surface) and its position
 *  span with one-based `line`/`column`.
 */
export type MdParagraphNode = {
  position: WrapPosition,
  type: string,
}

/**
 * Candidate shape the node translation reads from: both members stay
 *  optional so the guard validates before reading.
 */
export type MdNodeCandidate = {
  position?: undefined | WrapPosition,
  type?: undefined | string,
}

/**
 * One shallow continuation finding: the report `data` the rule renders
 *  through its Spanish message template.
 */
export type WrapFinding = {
  data: {
    expected: string,
    indent: string,
    line: string,
  },
}
