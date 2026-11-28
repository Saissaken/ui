import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import { TriggerMenu } from "@ui-sdk/effect/trigger-menu"
import { Schema } from "effect"

const people = [
  { value: "hollis", label: "Hollis Grant" },
  { value: "ines", label: "Inès Moreau" },
  { value: "kofi", label: "Kofi Mensah" },
  { value: "wren", label: "Wren Takahashi" },
  { value: "tomasz", label: "Tomasz Wójcik", disabled: true },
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
      props: {
        triggers: [
          {
            char: "@",
            spaces: 2,
            maxLength: 30,
            pattern: /[\p{L}.'-]/u,
            filter: "startsWith",
            insert: (item) => `@${item.label.split(" ")[0]} `,
          },
        ],
      },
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
                    .attr("placeholder", "Type @ and a first name…")
                ),
          }),
          menu.present("content")
            ? menu.content(h.div.key("content")).children(
                menu.list(h.div).children(
                  menu.group(h.div.key("people"), { id: "people" }).children(
                    menu
                      .groupLabel(h.div, { id: "people", group: "people" })
                      .children("People"),
                    ...people.map((person) =>
                      menu
                        .item(h.div.key(person.value), {
                          value: person.value,
                          label: person.label,
                          disabled: person.disabled,
                          group: "people",
                        })
                        .children(
                          person.label,
                          h.span
                            .attr("data-slot", "hint")
                            .children(
                              person.disabled
                                ? "Deactivated"
                                : `@${person.value}`
                            )
                        )
                    )
                  ),
                  menu.separator(h.div.key("separator")),
                  menu
                    .item(h.div.key("here"), {
                      value: "here",
                      label: "here",
                      keywords: ["everyone", "channel"],
                      onSelect: (_value, details) => details.insert("@here "),
                    })
                    .children(
                      menu
                        .itemIcon(h.span, { id: "here-icon", item: "here" })
                        .children(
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
                              h.path.attr(
                                "d",
                                "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"
                              ),
                              h.path.attr("d", "M16 3.128a4 4 0 0 1 0 7.744"),
                              h.path.attr("d", "M22 21v-2a4 4 0 0 0-3-3.87"),
                              h.circle.attrs({ cx: "9", cy: "7", r: "4" })
                            )
                        ),
                      "Notify everyone here"
                    )
                )
              )
            : null
        ),
    }),
})

export { Example }
