import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import { Select } from "@ui-sdk/effect/select"
import {
  type TokenDeletion,
  TokenInput,
  type TokenInputRenderToken,
  TokenInputTokens,
  type TokenInputValue,
} from "@ui-sdk/effect/token-input"
import {
  type TriggerMenuDataItem,
  TriggerMenu,
} from "@ui-sdk/effect/trigger-menu"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const modes = [
  { value: "whole", label: "Whole" },
  { value: "select", label: "Select" },
  { value: "revert", label: "Revert" },
] as const

const files = [
  { value: "src/app.tsx", label: "app.tsx", keywords: ["src"] },
  { value: "src/routes.ts", label: "routes.ts", keywords: ["src"] },
  { value: "src/styles.css", label: "styles.css", keywords: ["src"] },
  { value: "README.md", label: "README.md" },
  { value: "package.json", label: "package.json" },
]

const draft: TokenInputValue = [
  "Explain ",
  {
    type: "file",
    value: "src/routes.ts",
    label: "routes.ts",
    data: { trigger: "@" },
  },
  " in two sentences.",
]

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

const renderToken: TokenInputRenderToken = (h, parts, token) =>
  parts
    .token(h.span)
    .children(
      icon(h).children(
        h.path.attr(
          "d",
          "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"
        ),
        h.path.attr("d", "M14 2v5a1 1 0 0 0 1 1h5")
      ),
      token.label
    )

const Deletion = Schema.Literals(["whole", "select", "revert"])

const isDeletion = (value: unknown): value is TokenDeletion =>
  modes.some((mode) => mode.value === value)

const Message = UiSchema.TaggedEnum({
  ChangedDeletion: { deletion: Deletion },
  Removed: { labels: Schema.Array(Schema.String) },
})

const Example = Html.component({
  name: "Example",
  model: Deletion,
  message: Message,
  events: Log,
}).make({
  init: () => "whole" as const,
  update: ($, message) =>
    Message.match(message, {
      ChangedDeletion: ({ deletion }) => $.set(deletion),
      Removed: ({ labels }) =>
        $.emit(...labels.map((label) => log(`Removed ${label} (${$.model})`))),
    }),
  view: (h, deletion) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        Select(h, {
          props: { items: [...modes], value: deletion },
          onEmit: (event) =>
            event._tag === "ValueChange" && isDeletion(event.args[0])
              ? Message.ChangedDeletion({ deletion: event.args[0] })
              : undefined,
          view: (select) => {
            const shown = select.stateOf("value")
            return contents(h).children(
              select.label(h.div).children("Backspace"),
              select
                .trigger(h.button)
                .children(
                  select
                    .value(h.span)
                    .children(shown.placeholder ? null : shown.label),
                  icon(h).children(h.path.attr("d", "m6 9 6 6 6-6"))
                ),
              select.present("content")
                ? select.content(h.div).children(
                    ...modes.map((mode) => {
                      const indicator = { item: mode.value }
                      return select
                        .item(h.div.key(mode.value), { value: mode.value })
                        .children(
                          mode.label,
                          select.present("item-indicator", indicator)
                            ? select
                                .itemIndicator(h.span, indicator)
                                .children(
                                  icon(h).children(
                                    h.path.attr("d", "M20 6 9 17l-5-5")
                                  )
                                )
                            : null
                        )
                    })
                  )
                : null
            )
          },
        })
      ),
      Field(h, {
        view: (field) =>
          field.root(h.div).children(
            field.label(h.label).children("Prompt"),
            TokenInput(h, {
              props: { tokenDeletion: deletion, defaultValue: draft },
              onEmit: (event) =>
                event._tag === "ValueChange" && event.args[1].removed.length
                  ? Message.Removed({
                      labels: event.args[1].removed.map((token) => token.label),
                    })
                  : undefined,
              view: (input) =>
                contents(h).children(
                  input.editor(field.control(h.div)).onMount(
                    TokenInputTokens({
                      input: input.instance,
                      render: renderToken,
                    })
                  ),
                  TriggerMenu(h, {
                    props: {
                      editor: input.api.editor,
                      triggers: [{ char: "@", type: "file", items: files }],
                    },
                    view: (menu) =>
                      contents(h).children(
                        menu.present("content")
                          ? menu.content(h.div).children(
                              menu.list(h.div).children(
                                ...(
                                  menu.stateOf("list")
                                    .items as TriggerMenuDataItem[]
                                ).map((item) =>
                                  menu
                                    .item(h.div.key(item.value), {
                                      value: item.value,
                                      label: item.label,
                                    })
                                    .children(item.label)
                                )
                              )
                            )
                          : null
                      ),
                  })
                ),
            })
          ),
      })
    ),
})

export { Example }
