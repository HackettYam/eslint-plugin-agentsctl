/**
 * Declares the options schema of `no-direct-api-access`, currently the extra file patterns
 *  allowed to call the api.
 * @file api-options.ts
 */

export type NoDirectApiAccessOptions = {
  allowFilePatterns?: string[],
}
