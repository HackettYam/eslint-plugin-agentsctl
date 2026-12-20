/**
 * Constants of the generic JSDoc prose family: the placeholder phrases and regex families that
 *  repeat the tag name or the operation shape without naming concrete behavior. Both English
 *  placeholders and their Spanish counterparts are listed so the quality gate rejects
 *  boilerplate before translation and after it.
 * @file jsdoc-generic-constants.ts
 */

/** English function words excluded from the content-word budget. */
export const CONTENT_STOPWORDS = new Set(`
  a about after all also an and any are as at be been before being between but
  by can could did do does during each every for from had has have he her here
  his how i if in into is it its just may me might must my no not of on one
  only or our over own per same shall she should so some such than that the
  their them then there these they this those through to too under until us
  very via was we were what when where which while who will with within
  without would you your
`.trim().split(/\s+/u))

/** Placeholder descriptions that describe no concrete behavior. */
export const GENERIC_DESCRIPTIONS = new Set(`
  result
  the result
  value
  the value
  data
  the data
  props
  the props
  options
  the options
  parameters
  the parameters
  arguments
  the arguments
  input
  the input
  output
  the output
  item
  the item
  element
  the element
  object
  the object
  thing
  the thing
  stuff
  the stuff
  result of the operation
  the result of the operation
  operation result
  the operation result
  value of the operation
  the value of the operation
  operation value
  the operation value
  component props
  the component props
  props of the component
  the props of the component
  hook props
  the hook props
  props of the hook
  the props of the hook
  execution context
  the execution context
  context of the execution
  the context of the execution
  operation state
  the operation state
  state of the operation
  the state of the operation
  operation root
  the operation root
  root of the operation
  the root of the operation
  operation target
  the operation target
  target of the operation
  the target of the operation
  operation options
  the operation options
  options of the operation
  the options of the operation
  operation arguments
  the operation arguments
  arguments of the operation
  the arguments of the operation
  operation entries
  the operation entries
  entries of the operation
  the entries of the operation
  operation entry
  the operation entry
  entry of the operation
  the entry of the operation
  operation input
  the operation input
  input of the operation
  the input of the operation
  operation plan
  the operation plan
  plan of the operation
  the plan of the operation
  request received
  received request
  the request received
  the received request
  response under construction
  reply under construction
  the response under construction
  the reply under construction
  fastify request
  the fastify request
  fastify reply
  the fastify reply
  ast node
  the ast node
  ast node being inspected
  the ast node being inspected
  ast node that is inspected
  the ast node that is inspected
  ast statement
  the ast statement
  ast statement being inspected
  the ast statement being inspected
  ast statement that is inspected
  the ast statement that is inspected
  rendered element
  the rendered element
  created resource
  the created resource
  found element
  the found element
  processed record
  the processed record
  parsed content
  the parsed content
  elements found
  the elements found
  state and actions of the hook
  the state and actions of the hook
  hook state and actions
  the hook state and actions
  value exposed by the hook
  the value exposed by the hook
  indicates whether the condition is met
  indicates whether the condition is satisfied
  whether the condition is met
  whether the condition is satisfied
  whether the condition holds
  returns the result
  returns a value
  gets the result
  sets the value
  performs the operation
  handles the operation
`.trim().split('\n')
  .map((line) => line.trim())
  .filter((line) => line !== ''))

/** Regex families that describe placeholders rather than behavior. */
export const GENERIC_PATTERNS = [
  /^(?:the )?(?:result|value|data|props|options?|parameters?|arguments?|input|output|item|element|object)(?: of (?:the )?(?:operation|function|method|call))?$/u,
  /^(?:returns?|gets?|sets?|does|performs?|handles?|processes?) (?:the )?(?:result|value|data|operation|thing|item|element|object|input|output)$/u,
  /^(?:the )?(?:operation|function|method) (?:result|value|data|input|output|entry|options?|arguments?|state|root|target|plan)$/u,
  /^(?:the )?(?:rendered|created|found|processed|received) (?:element|resource|record|request|response|value|item)$/u,
  /^(?:the )?(?:request|response|reply|context|node|statement|value|data|input|output)(?: (?:received|processed|rendered|being inspected|under construction))?$/u,
  /^(?:the )?(?:fastify )?(?:request|reply)$/u,
  /^(?:the )?(?:ast )?(?:node|statement)(?: (?:being inspected|that is inspected))?$/u,
  /^(?:state and actions of the hook|hook state and actions|the hook state and actions)$/u,
  /^(?:the )?(?:value exposed by the hook|hook value)$/u,
  /^(?:indicates? )?whether the condition (?:is met|is satisfied|holds)$/u,
  /^(?:the )?(?:function|method) (?:result|value|data)$/u,
]
