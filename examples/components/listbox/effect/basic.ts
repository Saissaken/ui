import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { Listbox } from "@ui-sdk/effect/listbox"
import { Schema } from "effect"

const topics = [
  { value: "comments", label: "Comments" },
  { value: "mentions", label: "Mentions" },
  { value: "reactions", label: "Reactions" },
  { value: "sign-ins", label: "New sign-ins" },
  { value: "billing", label: "Billing" },
]

const check = <M>(h: Html.H<M>) =>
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
    .children(h.path.attr("d", "M20 6 9 17l-5-5"))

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
          field.label(h.label).children("Email me about"),
          Listbox(h, {
            props: {
              multiple: true,
              activation: "automatic",
              defaultValue: ["mentions"],
            },
            view: (listbox) =>
              listbox.root(field.control(h.div)).children(
                ...topics.map((topic) => {
                  const indicator = { item: topic.value }
                  return listbox
                    .item(h.div.key(topic.value), { value: topic.value })
                    .children(
                      topic.label,
                      listbox.present("item-indicator", indicator)
                        ? listbox
                            .itemIndicator(h.span, indicator)
                            .children(check(h))
                        : null
                    )
                })
              ),
          }),
          field
            .description(h.p)
            .children("Hold Shift to select a range, or Ctrl or ⌘ to add one.")
        ),
    }),
})

export { Example }
