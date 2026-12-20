/**
 * Barrel of the markdown wrap family: the wrap metrics, the span mechanics and the public
 *  report API re-exported under one path for the rule `md-wrap-continuation` and its dogfood
 *  suite. Re-exports hold no module definitions of their own (the census skips them).
 * @file paragraph-wrap.ts
 */

export { contentColumn, rawIndent } from './wrap-columns.js'

export {
  paragraphOf,
  paragraphWrapFindings,
  reportParagraphWrap,
} from './wrap-check.js'

export { continuationIndent } from './wrap-span.js'
