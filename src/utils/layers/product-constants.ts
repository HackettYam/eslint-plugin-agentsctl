/**
 * Restricts the native control rules to the `features`, `routes` and `widgets` product layers,
 *  excluding test fixtures.
 * @file product-constants.ts
 */

/**
 * Matches paths under the `features`, `routes` or `widgets` product layers while excluding test
 *  suites.
 */
export const PRODUCT_LAYER_PATTERN = /\/src\/(?:features|routes|widgets)\/(?!.*__tests__\/)/
