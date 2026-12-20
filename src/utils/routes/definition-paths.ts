/**
 * Groups the route-path helpers of the route DEFINITION contract: the routes-directory mark
 *  the consumer declares and the detectors of the DEFINITION file (non-Pascal basename). The
 *  full surface lives in `definition.ts` (re-export): the logic guards in the modules of their
 *  family and the listener in `definition.ts`.
 * @file definition-paths.ts
 */

/**
 * Checks whether a file sits under the declared routes directory.
 * @param filename Path of the file tested for the routes segment.
 * @param routeDirMark Filename inclusion mark of the routes directory (`/src/routes/`).
 * @returns `true` when the path contains the routes directory segment.
 */
export const isRouteDirFile = (filename: string, routeDirMark: string): boolean => (
  filename.includes(routeDirMark)
)

/**
 * Detects a route DEFINITION file by its non-Pascal basename inside `routes/`.
 * @param filename Path whose basename stem decides between definition and page
 *  component.
 * @param routeDirMark Filename inclusion mark of the routes directory.
 * @returns `true` for non-Pascal files under the route dir (`<slug>.tsx`,
 *  `__root.tsx`, `index.tsx`); PascalCase page components are rejected as
 *  `routeFile`.
 */
export const isRouteDefinitionFile = (filename: string, routeDirMark: string): boolean => {
  const basename = filename.split('/').at(-1) ?? ''
  const stem = basename.replace(/\.[a-z]+$/, '')
  const isPascalStem = (/^[A-Z]/).test(stem)

  return isRouteDirFile(filename, routeDirMark) && !isPascalStem
}
