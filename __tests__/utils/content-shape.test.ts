/**
 * Unit tests for `content-shape`: the file exemption decision accepts the
 *  documented production zones (docs trees, Spanish i18n resources, detector
 *  data) and marks every other product file as subject to the content
 *  language rules.
 */

import {
  describe,
  expect,
  it,
} from 'vite-plus/test'

import { isContentExemptFile } from '../../src/utils/comments/content-shape.js'

describe('isContentExemptFile', () => {
  it('exempts docs trees at every depth', () => {
    const isRootDocs = isContentExemptFile('docs/plan.md')

    const isNestedDocs = isContentExemptFile('service/docs/ARCHITECTURE.md')

    expect(isRootDocs).toBe(true)
    expect(isNestedDocs).toBe(true)
  })

  it('exempts the Spanish i18n resources', () => {
    const isEsCopy = isContentExemptFile('src/i18n/resources/es/harness.ts')

    expect(isEsCopy).toBe(true)
  })

  it('exempts the detector data hooks', () => {
    const isLexicon = isContentExemptFile('src/utils/comments/language-data.ts')

    expect(isLexicon).toBe(true)
  })

  it('keeps product sources subject to the rule', () => {
    const isBackendModule = isContentExemptFile('src/modules/runs/store.ts')

    const isConfigRoot = isContentExemptFile('vite.config.ts')

    expect(isBackendModule).toBe(false)
    expect(isConfigRoot).toBe(false)
  })
})
