/**
 * Type shapes of the api-layer detection: the call shape the native `fetch` guard reads.
 * @file api-types.ts
 */

/** Models a call whose callee may be the native `fetch` identifier. */
export type NativeFetchCall = {
  callee: {
    name?: string | undefined,
    type?: string | undefined,
  },
}

/** Models an import declaration whose source value may be any expression. */
export type ImportSourceHolder = {
  source?: {
    value?: unknown,
  } | undefined,
}
