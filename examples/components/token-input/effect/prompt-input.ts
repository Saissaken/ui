import { Command, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { contents } from "@ui-sdk/effect/primitive"
import {
  createTokenInputController,
  type Token,
  TokenInput,
  type TokenInputRenderToken,
  TokenInputTokens,
  toText,
} from "@ui-sdk/effect/token-input"
import {
  type TriggerMenuDataItem,
  TriggerMenu,
} from "@ui-sdk/effect/trigger-menu"
import { Effect, Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const files = [
  { value: "src/app.tsx", label: "app.tsx", keywords: ["src"] },
  { value: "src/routes.ts", label: "routes.ts", keywords: ["src"] },
  { value: "src/styles.css", label: "styles.css", keywords: ["src"] },
  { value: "README.md", label: "README.md" },
  { value: "package.json", label: "package.json" },
]

const skills = [
  {
    value: "search",
    label: "search",
    arguments: [{ name: "query", hint: "<query>", required: true }],
  },
  { value: "review", label: "review" },
  { value: "summarize", label: "summarize" },
]

const loadFile = () => new Promise<void>((resolve) => setTimeout(resolve, 800))

const prompt = createTokenInputController()

const icon = <M>(h: Html.H<M>) =>
  h.svg.attrs({
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
  })

const FileIcon = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr(
      "d",
      "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"
    ),
    h.path.attr("d", "M14 2v5a1 1 0 0 0 1 1h5")
  )

const CodeIcon = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr("d", "m16 18 6-6-6-6"),
    h.path.attr("d", "m8 6-6 6 6 6")
  )

const ClockIcon = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.circle.attrs({ cx: "12", cy: "12", r: "10" }),
    h.path.attr("d", "M12 6v6l4 2")
  )

const CheckIcon = <M>(h: Html.H<M>) =>
  icon(h).children(h.path.attr("d", "M20 6 9 17l-5-5"))

const CloseIcon = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr("d", "M18 6 6 18"),
    h.path.attr("d", "m6 6 12 12")
  )

const ArrowUpIcon = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr("d", "m5 12 7-7 7 7"),
    h.path.attr("d", "M12 19V5")
  )

const renderToken: TokenInputRenderToken = (h, parts, token) =>
  parts
    .token(h.span)
    .children(
      token.type === "skill" ? CodeIcon(h) : FileIcon(h),
      token.type === "skill" ? `/${token.label}` : token.label,
      token.data?.run === "running" ? ClockIcon(h) : null,
      token.data?.run === "done" ? CheckIcon(h) : null,
      parts.tokenRemove(h.button).children(CloseIcon(h))
    )

const Message = UiSchema.TaggedEnum({
  Sent: {},
  Finished: { text: Schema.String },
})

const mark = (tokens: ReadonlyArray<Token>, run: string) =>
  Effect.sync(() => {
    for (const skill of tokens) {
      prompt.updateToken(skill.id!, { data: { ...skill.data, run } })
    }
  })

const Run = Command.make("Run", { args: {} }, () => {
  const skillTokens = prompt
    .getValue()
    .filter(
      (segment): segment is Token =>
        typeof segment !== "string" && segment.type === "skill"
    )
  return mark(skillTokens, "running").pipe(
    Effect.andThen(Effect.sleep(1500)),
    Effect.andThen(mark(skillTokens, "done")),
    Effect.andThen(
      Effect.sync(() => {
        const text = toText(prompt.getValue())
        prompt.clear()
        return Message.Finished({ text })
      })
    )
  )
})

const Example = Html.component({
  name: "Example",
  model: Schema.Boolean,
  message: Message,
  events: Log,
}).make({
  init: () => false,
  update: ($, message) =>
    Message.match(message, {
      Sent: () =>
        $.model || !prompt.getLabel().trim()
          ? $.model
          : $.set(true).run(Run.make({})),
      Finished: ({ text }) => $.set(false).emit(log(`Sent ${text}`)),
    }),
  view: (h, running) =>
    TokenInput(h, {
      props: { controller: prompt, onSubmit: () => {} },
      onEmit: (event) => (event._tag === "Submit" ? Message.Sent() : undefined),
      view: (input) =>
        contents(h).children(
          h.div
            .key("card")
            .attr("data-slot", "card")
            .children(
              input
                .editor(h.div, { placeholder: "Ask anything. Type @ or /" })
                .attr("aria-label", "Prompt")
                .onMount(
                  TokenInputTokens({
                    input: input.instance,
                    render: renderToken,
                  })
                ),
              h.div.attr("data-slot", "row").children(
                h.button
                  .attrs({ type: "button", "data-size": "sm" })
                  .on("mousedown", () => undefined, {
                    preventDefault: "always",
                  })
                  .on("click", () => {
                    prompt.insert(
                      { type: "file", value: "README.md", label: "README.md" },
                      { resolve: loadFile() }
                    )
                    return undefined
                  })
                  .children("Attach README"),
                h.button
                  .attrs({
                    type: "button",
                    "data-variant": "solid",
                    "data-size": "sm",
                    "data-shape": "round",
                    "aria-label": running ? "Running" : "Send",
                  })
                  .disabled(running)
                  .on("click", () => Message.Sent())
                  .children(running ? ClockIcon(h) : ArrowUpIcon(h))
              )
            ),
          TriggerMenu(h, {
            key: "menu",
            props: {
              editor: input.api.editor,
              triggers: [
                { char: "@", type: "file", items: files },
                { char: "/", boundary: "start", type: "skill", items: skills },
              ],
              onSelect: (_value, details) =>
                details.trigger === "@" ? loadFile() : undefined,
            },
            view: (menu) =>
              contents(h).children(
                menu.present("hint", { text: true })
                  ? menu.hint(h.span.key("hint"), { text: true })
                  : null,
                menu.present("content")
                  ? menu.content(h.div.key("content")).children(
                      menu
                        .empty(h.div)
                        .children(
                          menu.stateOf("empty").empty ? "No matches" : null
                        ),
                      menu.list(h.div).children(
                        ...(
                          menu.stateOf("list").items as TriggerMenuDataItem[]
                        ).map((item) =>
                          menu
                            .item(h.div.key(item.value), {
                              value: item.value,
                              label: item.label,
                              disabled: item.disabled,
                            })
                            .children(item.label)
                        )
                      )
                    )
                  : null
              ),
          })
        ),
    }),
})

export { Example }
