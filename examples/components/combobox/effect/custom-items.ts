import { Html } from "@effect/ui/html"
import { Combobox } from "@ui-sdk/effect/combobox"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const users = [
  { id: 1, name: "Hollis Grant", username: "hollis", role: "Owner" },
  { id: 2, name: "Inès Moreau", username: "ines", role: "Admin" },
  { id: 3, name: "Kofi Mensah", username: "kofi", role: "Member" },
  { id: 4, name: "Wren Takahashi", username: "wren", role: "Member" },
  { id: 5, name: "Tomasz Wójcik", username: "tomasz", role: "Guest" },
]

const svg = <M>(h: Html.H<M>) =>
  h.svg.attrs({
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
  })

const chevron = <M>(h: Html.H<M>) =>
  svg(h).children(h.path.attr("d", "m6 9 6 6 6-6"))

const check = <M>(h: Html.H<M>) =>
  svg(h).children(h.path.attr("d", "M20 6 9 17l-5-5"))

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Combobox(h, {
      view: (combobox) =>
        contents(h).children(
          h.div
            .attr("data-slot", "stack")
            .children(
              combobox.label(h.label).children("Owner"),
              h.div
                .attr("data-slot", "row")
                .children(
                  combobox.input(h.input).attr("placeholder", "Search people…"),
                  combobox
                    .trigger(h.button)
                    .attr("aria-label", "Show people")
                    .children(chevron(h))
                )
            ),
          combobox.present("content")
            ? combobox.content(h.div).children(
                combobox.present("empty")
                  ? combobox
                      .empty(h.div)
                      .children(
                        combobox.stateOf("empty").empty
                          ? "No people found."
                          : null
                      )
                  : null,
                combobox.list(h.div).children(
                  ...users.map((user) => {
                    const indicator = { item: user.username }
                    return combobox
                      .item(h.div.key(user.username), {
                        value: user.username,
                        label: user.name,
                        keywords: [user.username],
                      })
                      .children(
                        h.span
                          .attr("data-slot", "badge")
                          .children(user.name.slice(0, 1)),
                        h.span
                          .attr("data-slot", "stack")
                          .children(
                            h.span.children(user.name),
                            h.span
                              .attr("data-slot", "hint")
                              .children(`@${user.username}`)
                          ),
                        h.span.attr("data-slot", "hint").children(user.role),
                        combobox.present("item-indicator", indicator)
                          ? combobox
                              .itemIndicator(h.span, indicator)
                              .children(check(h))
                          : null
                      )
                  })
                )
              )
            : null
        ),
    }),
})

export { Example }
