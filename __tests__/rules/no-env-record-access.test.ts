/**
 * Exercise `no-env-record-access`: the bare env record, the non-declared key of the keyed
 *  accessors, the member reads, the bindings and the destructuring are reported, while the
 *  `ENV_KEYS.<NAME>` calls and the child-process hand-off shapes pass untouched.
 */

import { RuleTester } from 'eslint'

import { noEnvRecordAccess } from '../../src/rules/no-env-record-access.js'

const ruleTester = new RuleTester({ languageOptions: { sourceType: 'module' } })

ruleTester.run('no-env-record-access', noEnvRecordAccess, {
  invalid: [
    {
      code: 'processEnv()\n',
      errors: [{ messageId: 'keyedAccess' }],
    },
    {
      code: "processEnvRead('PORT')\n",
      errors: [{ messageId: 'declaredKey' }],
    },
    {
      code: 'processEnvRead(keyName)\n',
      errors: [{ messageId: 'declaredKey' }],
    },
    {
      code: "processEnvWrite(keyName, 'v')\n",
      errors: [{ messageId: 'declaredKey' }],
    },
    {
      code: 'processEnvDelete(keyName)\n',
      errors: [{ messageId: 'declaredKey' }],
    },
    {
      code: "processEnvWrite(ENV_KEYS['PORT'], 'v')\n",
      errors: [{ messageId: 'declaredKey' }],
    },
    {
      code: 'processEnvRead(contract.KEY)\n',
      errors: [{ messageId: 'declaredKey' }],
    },
    {
      code: 'spawn(command, { env: processEnvRecord() })\nconst held = processEnvRecord()\n',
      errors: [{ messageId: 'recordBind' }],
    },
    {
      code: "processEnvRecord().PORT = '4321'\n",
      errors: [{ messageId: 'recordMember' }],
    },
    {
      code: 'delete processEnvRecord().PORT\n',
      errors: [{ messageId: 'recordMember' }],
    },
    {
      code: 'const { PORT } = processEnvRecord()\n',
      errors: [{ messageId: 'recordDestructure' }],
    },
    {
      code: 'const { ...rest } = processEnvRecord()\n',
      errors: [{ messageId: 'recordDestructure' }],
    },
    {
      code: 'let held\nheld = processEnvRecord()\n',
      errors: [{ messageId: 'recordBind' }],
    },
    {
      code: 'let container\n;({ PORT } = processEnvRecord())\n',
      errors: [{ messageId: 'recordDestructure' }],
    },
    {
      code: 'const port = processEnvRecord().PORT\n',
      errors: [{ messageId: 'recordMember' }],
    },
  ],
  valid: [
    { code: 'processEnvRead(ENV_KEYS.PORT)\n' },
    { code: "processEnvWrite(ENV_KEYS.PORT, '4321')\n" },
    { code: 'processEnvDelete(ENV_KEYS.PORT)\n' },
    { code: 'spawn(command, { env: processEnvRecord() })\n' },
    { code: 'spawn(command, { ...processEnvRecord() })\n' },
    { code: 'function launch(env = processEnvRecord()) {}\n' },
    { code: 'format(record())\n' },
    { code: 'const record = makeRecord()\n' },
  ],
})
