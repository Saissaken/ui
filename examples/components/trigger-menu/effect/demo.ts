import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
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

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    TriggerMenu(h, {
      props: { triggers: [{ char: "@", type: "mention", items: people }] },
      view: (menu) =>
        contents(h).children(
          Field(h, {
            key: "field",
            view: (field) =>
              field
                .root(h.div)
                .children(
                  field.label(h.label).children("Message"),
                  menu
                    .input(field.control(h.textarea))
                    .attr("placeholder", "Type @ to mention someone…")
                ),
          }),
          h.div
            .key("status")
            .attr("data-slot", "visually-hidden")
            .children(menu.status(h.div, { text: true })),
          menu.present("content")
            ? menu.content(h.div.key("content")).children(
                menu
                  .empty(h.div)
                  .children(
                    menu.stateOf("empty").empty ? "No one found" : null
                  ),
                menu.list(h.div).children(
                  ...(menu.stateOf("list").items as TriggerMenuDataItem[]).map(
                    (item) =>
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
    }),
})

export { Example }
