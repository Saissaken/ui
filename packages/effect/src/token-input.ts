import { Mount, type View } from "@effect/ui"
import { BrowserHost, Html } from "@effect/ui/html"
import { type Token, tokenInput } from "@ui-sdk/core/token-input"
import { Effect, Exit, Schema, Scope, Stream } from "effect"
import {
  type ConnectedParts,
  createConnected,
  createParts,
} from "./create-parts"

/**
 * A text field with atomic tokens. A TriggerMenu inside it suggests into it.
 * Its `view` gets the parts: `root`, `editor`, `token`, `tokenRemove` and `formInput`.
 * @stable
 */
const TokenInput = createParts(
  tokenInput,
  {
    root: "div",
    editor: "div",
    token: "span",
    "token-remove": "button",
    "form-input": "input",
  },
  // Enter submits only when the consumer handles it.
  { given: ["onSubmit"] }
)

const tokenTags = { token: {}, "token-remove": {} } as const

type Connected = ConnectedParts<typeof tokenInput, typeof tokenTags>

/**
 * A token's parts, for `TokenInputTokens`: `token`, its chip, and
 * `tokenRemove`, which removes it when pressed. Both know their token.
 * @stable
 */
type TokenInputTokenParts = Omit<Connected, "token" | "tokenRemove"> & {
  readonly token: View.Part<string, []>
  readonly tokenRemove: View.Part<string, []>
}

/**
 * Renders one token's content inside its host in the editor.
 * @stable
 */
type TokenInputRenderToken = (
  h: Html.H<never>,
  parts: TokenInputTokenParts,
  token: Token
) => View.Content<never>

// A token's parts find their input through its instance.
const TokenParts = createConnected(tokenInput, tokenTags)

type TokenInstance = Connected["instance"] & object

const Opaque = Schema.declare(
  (
    value
  ): value is {
    instance: TokenInstance
    id: string
    render: TokenInputRenderToken
  } => typeof value === "object" && value !== null,
  { identifier: "UiSdk.TokenInputTokenProps" }
)

// One token's content, a root of its own inside the token's host, which the
// editor makes and owns.
const TokenView = Html.component({
  name: "TokenInputToken",
  props: Opaque,
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) => {
    const { instance, id, render } = h.props
    return TokenParts(h, {
      props: { instance } as never,
      view: (parts) => {
        const token = instance.api.internal
          .hosts()
          .find((entry: { id: string }) => entry.id === id)?.token
        const own = { id, token: id }
        const tokenParts = {
          ...parts,
          token: (builder: never) => parts.token(builder, own),
          tokenRemove: (builder: never) => parts.tokenRemove(builder, own),
        } as unknown as TokenInputTokenParts
        return token ? render(h as never, tokenParts, token) : h.span
      },
    })
  },
})

/**
 * Renders each token's content, from `render`, into its host in the editor,
 * in place of its label. Put it on the `editor` part, with the parts' `instance`.
 *
 * @example
 * input.editor(h.div).onMount(TokenInputTokens({ input: input.instance, render }))
 * @stable
 */
const TokenInputTokens = Mount.makeStream(
  "UiSdk.TokenInputTokens",
  { args: { input: Schema.Any, render: Schema.Any } },
  (_node, args) =>
    Stream.callback<never>(() =>
      Effect.acquireRelease(
        Effect.sync(() => {
          const instance = args.input as TokenInstance
          const render = args.render as TokenInputRenderToken
          const internal = instance.api.internal
          const shown = new Map<string, { host: Element; close: () => void }>()
          const sync = () => {
            const live = new Set<string>()
            for (const { id, host } of internal.hosts()) {
              live.add(id)
              if (shown.get(id)?.host === host) {
                continue
              }
              shown.get(id)?.close()
              const scope = Effect.runSync(Scope.make())
              Effect.runSync(
                BrowserHost.mountEffect(
                  TokenView,
                  { instance, id, render },
                  host
                ).pipe(Scope.provide(scope)) as Effect.Effect<unknown>
              )
              shown.set(id, {
                host,
                close: () => Effect.runSync(Scope.close(scope, Exit.void)),
              })
            }
            for (const [id, entry] of shown) {
              if (!live.has(id)) {
                entry.close()
                shown.delete(id)
              }
            }
          }
          internal.setCustom(true)
          sync()
          const unsubscribe = instance.subscribe(sync)
          return () => {
            unsubscribe()
            shown.forEach((entry) => entry.close())
            shown.clear()
            internal.setCustom(false)
          }
        }),
        (stop) => Effect.sync(stop)
      ).pipe(Effect.andThen(Effect.never))
    )
)

export {
  createTokenInputController,
  defaultCodec,
  fromText,
  toLabel,
  toText,
} from "@ui-sdk/core/token-input"
export type {
  UndoStackOptions,
  TextEditorAdapter,
  TextRange,
  Token,
  TokenCodec,
  TokenDeletion,
  TokenInputApi,
  TokenInputChangeOptions,
  TokenInputController,
  TokenInputEditorProps,
  TokenInputEditorState,
  TokenInputOptions,
  TokenInputPrimitive,
  TokenInputTokenProps,
  TokenInputTokenState,
  TokenInputValue,
  TokenInputSubmitDetails,
  TokenInputValueChangeDetails,
  TokenInputValueChangeReason,
  TokenInsert,
} from "@ui-sdk/core/token-input"

export {
  TokenInput,
  type TokenInputRenderToken,
  TokenInputTokens,
  type TokenInputTokenParts,
}
