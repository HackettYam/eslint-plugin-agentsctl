/**
 * Env record custody (`no-env-record-access`): the apps read, write and delete the process
 *  environment through the keyed accessors of the shared node home — declaring the name of ONE
 *  variable per call from the `ENV_KEYS` contract — and the whole-record snapshot stays in ONE
 *  shape: passed straight into the child-process env (spawn options, spread or the default of
 *  an injected record parameter). Binding the record to a variable, destructuring it or
 *  reading members out of the call turns the snapshot back into unrestricted env access — the
 *  runtime guard of `process-env.ts` blocks the sensitive keys, and this rule blocks EVERY key
 *  the contract does not declare. The checks live in `utils/env/env-record.ts`.
 * @file no-env-record-access.ts
 */

import type { Rule } from 'eslint'

import {
  checkEnvRecordAssignment,
  checkEnvRecordBinding,
  checkEnvRecordCall,
  checkEnvRecordMember,
} from '../utils/env/env-record.js'

export const noEnvRecordAccess: Rule.RuleModule = {
  create(context) {
    return {
      AssignmentExpression: (node) => checkEnvRecordAssignment(context, node),
      CallExpression: (node) => checkEnvRecordCall(context, node),
      MemberExpression: (node) => checkEnvRecordMember(context, node),
      VariableDeclarator: (node) => checkEnvRecordBinding(context, node),
    }
  },
  meta: {
    docs: {
      description: 'Process env access stays keyed; the record snapshot is child-process inheritance only.',
    },
    messages: {
      declaredKey: 'Declare the key from the env contract: the accessor takes ENV_KEYS.<NAME> directly.',
      keyedAccess: 'Process env through the whole record: use processEnvRead/processEnvWrite/processEnvDelete with the variable key.',
      recordBind: 'Do not bind the env record to a variable: pass it straight to the child-process env.',
      recordDestructure: 'Do not destructure the env record: use processEnvRead with the variable key.',
      recordMember: 'Do not read members out of the env record: use processEnvRead with the variable key.',
    },
    schema: [],
    type: 'problem',
  },
}
