/**
 * Registers the vendor plugin surface of one scope: the core set (stylistic, the local plugin
 *  and the invariant plugins) plus the block extras (`react-hooks`, `jsx-a11y`, the dialect
 *  plugin). The legacy-shaped vendor plugins (`math`, `promise`) go through the registration
 *  bridge, mirroring the `react-hooks` gap of the frontend block.
 * @file app-block-plugins.ts
 */

import stylistic from '@stylistic/eslint-plugin'
import type { ESLint } from 'eslint'
import codeComplete from 'eslint-plugin-code-complete'
import deMorgan from 'eslint-plugin-de-morgan'
import functional from 'eslint-plugin-functional'
import importX from 'eslint-plugin-import-x'
import jsdoc from 'eslint-plugin-jsdoc'
import math from 'eslint-plugin-math'
import perfectionist from 'eslint-plugin-perfectionist'
import promise from 'eslint-plugin-promise'
import regexp from 'eslint-plugin-regexp'

import { agentsctlLocalPlugin } from '../plugin.js'

import { type AppBlockOptions } from './app-block-options.js'

/**
 * Converts a vendor plugin object into the flat `ESLint.Plugin` face the registration record
 *  requires: `promise` ships legacy configs (`plugins: string[]`) whose typings fall outside
 *  the current plugin contract, so the conversion is named at the registration boundary.
 * @param vendor Vendor plugin object typed by its package, not by the ESLint contract.
 * @returns The same object typed as the flat `ESLint.Plugin`.
 */
const asPlugin = (vendor: unknown): ESLint.Plugin => vendor as ESLint.Plugin

/**
 * Register the plugin surface of one scope: the core set (stylistic, local
 *  plugin, invariant plugins) plus the block's extras (`react-hooks`,
 *  `jsx-a11y`, the dialect plugin). Legacy-shaped vendor plugins (`math`,
 *  `promise`) carry the registration-scoped cast, mirroring the
 *  `react-hooks` gap in the frontend block.
 * @param options The option surface declared by the scope block.
 * @returns The plugin record for the scope.
 */
export const pluginScope = (options: AppBlockOptions): Record<string, ESLint.Plugin> => {
  return {
    '@stylistic': stylistic,
    'agentsctl': agentsctlLocalPlugin,
    'code-complete': codeComplete,
    'de-morgan': deMorgan,
    functional,
    'import-x': importX,
    jsdoc,

    /*
     * `math`/`promise` ship legacy configs (`plugins: string[]`) that fall
     *  outside the `@eslint/core` `Plugin` contract; the cast is scoped to the
     *  registration point, mirroring the `react-hooks` gap in the frontend block.
     */
    'math': math as ESLint.Plugin,
    perfectionist,
    'promise': asPlugin(promise),
    regexp,
    ...(options.plugins ?? {}),
  }
}
