/**
 * Constants of the env record-custody family (`no-env-record-access`): the keyed accessors of
 *  the env family and the name of the env-contract record they read the key from.
 * @file env-constants.ts
 */

/** Keyed accessors of the env family: every call takes the variable name. */
export const ENV_KEYED_ACCESSOR_NAMES = new Set([
  'processEnvDelete',
  'processEnvRead',
  'processEnvWrite',
])

/** Name of the env-contract record the keyed accessors read the key from. */
export const ENV_KEYS_RECORD_NAME = 'ENV_KEYS'

/** Name of the whole-record snapshot accessor the child-process env inherits. */
export const ENV_RECORD_NAME = 'processEnvRecord'

/** Name of the whole-record accessor the apps call bare (keyed access is required). */
export const ENV_SNAPSHOT_NAME = 'processEnv'
