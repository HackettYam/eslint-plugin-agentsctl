/**
 * Declare the JSX accessibility contract for the frontend scope: the `recommended` surface of
 *  `eslint-plugin-jsx-a11y` (31 rules, one omitted below), applied only to the frontend, the
 *  sole scope containing JSX. `eslint.config.ts` registers the plugin in its frontend block,
 *  and the Oxlint bridge loads the real plugin under the `jsx-a11y-js` alias so oxlint's own
 *  default rules never activate outside this contract. Justified deviations:
 *  `click-events-have-key-events` is omitted (off) because its check ignores the role and reads
 *  only the DOM tag, flagging canonical composite widgets (`<li role="option" onClick>`, whose
 *  keyboard handling belongs to the parent listbox); `no-static-element-interactions` and
 *  `no-noninteractive-element-interactions` cover the same case through role semantics.
 *  `no-redundant-roles` allows `list` on `ul`/`ol` because the explicit `role="list"` restores
 *  list semantics in Safari/VoiceOver when CSS applies `list-style: none` (the canonical DS
 *  pattern). Composite widgets (`tablist`, `menu`) are focusable by program (`tabIndex={-1}`)
 *  but never enter the tab order: roving focus lives on their items.
 * @file a11y-sections.ts
 */

import type { Linter } from 'eslint'

export const a11yRules: Linter.RulesRecord = {
  'jsx-a11y/alt-text': 'error',
  'jsx-a11y/anchor-has-content': 'error',
  'jsx-a11y/anchor-is-valid': 'error',
  'jsx-a11y/aria-activedescendant-has-tabindex': 'error',
  'jsx-a11y/aria-props': 'error',
  'jsx-a11y/aria-proptypes': 'error',
  'jsx-a11y/aria-role': 'error',
  'jsx-a11y/aria-unsupported-elements': 'error',
  'jsx-a11y/autocomplete-valid': 'error',
  'jsx-a11y/heading-has-content': 'error',
  'jsx-a11y/html-has-lang': 'error',
  'jsx-a11y/iframe-has-title': 'error',
  'jsx-a11y/img-redundant-alt': 'error',
  'jsx-a11y/interactive-supports-focus': [
    'error',
    {
      tabbable: [
        'button',
        'checkbox',
        'link',
        'searchbox',
        'spinbutton',
        'switch',
        'textbox',
      ],
    },
  ],
  'jsx-a11y/label-has-associated-control': 'error',
  'jsx-a11y/media-has-caption': 'error',
  'jsx-a11y/mouse-events-have-key-events': 'error',
  'jsx-a11y/no-access-key': 'error',
  'jsx-a11y/no-autofocus': 'error',
  'jsx-a11y/no-distracting-elements': 'error',
  'jsx-a11y/no-interactive-element-to-noninteractive-role': [
    'error',
    {
      canvas: ['img'],
      tr: ['none', 'presentation'],
    },
  ],
  'jsx-a11y/no-noninteractive-element-interactions': [
    'error',
    {
      alert: [
        'onKeyUp',
        'onKeyDown',
        'onKeyPress',
      ],
      body: ['onError', 'onLoad'],
      dialog: [
        'onKeyUp',
        'onKeyDown',
        'onKeyPress',
      ],
      handlers: [
        'onClick',
        'onError',
        'onLoad',
        'onMouseDown',
        'onMouseUp',
        'onKeyPress',
        'onKeyDown',
        'onKeyUp',
      ],
      iframe: ['onError', 'onLoad'],
      img: ['onError', 'onLoad'],
    },
  ],
  'jsx-a11y/no-noninteractive-element-to-interactive-role': [
    'error',
    {
      fieldset: ['radiogroup', 'presentation'],
      li: [
        'menuitem',
        'menuitemradio',
        'menuitemcheckbox',
        'option',
        'row',
        'tab',
        'treeitem',
      ],
      ol: [
        'listbox',
        'menu',
        'menubar',
        'radiogroup',
        'tablist',
        'tree',
        'treegrid',
      ],
      table: ['grid'],
      td: ['gridcell'],
      ul: [
        'listbox',
        'menu',
        'menubar',
        'radiogroup',
        'tablist',
        'tree',
        'treegrid',
      ],
    },
  ],
  'jsx-a11y/no-noninteractive-tabindex': [
    'error',
    {
      allowExpressionValues: true,
      roles: ['tabpanel'],
      tags: [],
    },
  ],
  'jsx-a11y/no-redundant-roles': [
    'error',
    {
      ol: ['list'],
      ul: ['list'],
    },
  ],
  'jsx-a11y/no-static-element-interactions': [
    'error',
    {
      allowExpressionValues: true,
      handlers: [
        'onClick',
        'onMouseDown',
        'onMouseUp',
        'onKeyPress',
        'onKeyDown',
        'onKeyUp',
      ],
    },
  ],
  'jsx-a11y/role-has-required-aria-props': 'error',
  'jsx-a11y/role-supports-aria-props': 'error',
  'jsx-a11y/scope': 'error',
  'jsx-a11y/tabindex-no-positive': 'error',
}
