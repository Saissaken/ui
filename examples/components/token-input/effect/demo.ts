import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import {
  TokenInput,
  type TokenInputRenderToken,
  TokenInputTokens,
} from "@ui-sdk/effect/token-input"
import {
  type TriggerMenuDataItem,
  TriggerMenu,
} from "@ui-sdk/effect/trigger-menu"
import { Schema } from "effect"

const people = [
  { value: "hollis", label: "Hollis Grant" },
  { value: "ines", label: "Inès Moreau" },
  { value: "kofi", label: "Kofi Mensah" },
  { value: "wren", label: "Wren Takahashi" },
  { value: "tomasz", label: "Tomasz Wójcik" },
]

const renderToken: TokenInputRenderToken = (h, parts, token) =>
  parts.token(h.span).children(
    token.label,
    parts.tokenRemove(h.button).children(
      h.svg
        .attrs({
          viewBox: "0 0 24 24",
          fill: "none",
          stroke: "currentColor",
          "stroke-width": "2",
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
          "aria-hidden": "true",
        })
        .children(
          h.path.attr("d", "M18 6 6 18"),
          h.path.attr("d", "m6 6 12 12")
        )
    )
  )

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Field(h, {
      view: (field) =>
        field.root(h.div).children(
          field.label(h.label).children("Message"),
          TokenInput(h, {
            view: (input) =>
              contents(h).children(
                input
                  .editor(field.control(h.div), {
                    placeholder: "Type @ to mention someone…",
                  })
                  .onMount(
                    TokenInputTokens({
                      input: input.instance,
                      render: renderToken,
                    })
                  ),
                TriggerMenu(h, {
                  props: {
                    editor: input.api.editor,
                    triggers: [{ char: "@", type: "mention", items: people }],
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
    }),
})

export { Example }
