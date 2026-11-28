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

const search = <M>(h: Html.H<M>) =>
  svg(h).children(
    h.path.attr("d", "m21 21-4.34-4.34"),
    h.circle.attrs({ cx: "11", cy: "11", r: "8" })
  )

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
          h.div.attr("data-slot", "stack").children(
            combobox.label(h.label).children("Assignee"),
            h.div.attr("data-slot", "row").children(
              h.div
                .attr("data-slot", "row")
                .children(
                  search(h),
                  combobox.input(h.input).attr("placeholder", "Search people…")
                ),
              combobox
                .trigger(h.button)
                .attr("aria-label", "Show people")
                .children(
                  svg(h).children(
                    h.path.attr(
                      "d",
                      combobox.stateOf("trigger").open
                        ? "m18 15-6-6-6 6"
                        : "m6 9 6 6 6-6"
                    )
                  )
                )
            )
          ),
          combobox.present("content")
            ? combobox.content(h.div).children(
                combobox.present("empty")
                  ? combobox
                      .empty(h.div)
                      .children(
                        combobox.stateOf("empty").empty
                          ? "No one by that name."
                          : null
                      )
                  : null,
                combobox.list(h.div).children(
                  ...users.map((user) => {
                    const props = {
                      value: user.username,
                      label: user.name,
                      keywords: [user.username],
                    }
                    const state = combobox.stateOf("item", props)
                    return combobox
                      .item(h.div.key(user.username), props)
                      .children(
                        h.span
                          .attr("data-slot", "badge")
                          .children(user.name.slice(0, 1)),
                        h.span
                          .attr("data-slot", "stack")
                          .children(
                            user.name,
                            h.span
                              .attr("data-slot", "hint")
                              .children(`@${user.username}`)
                          ),
                        state.selected
                          ? check(h)
                          : state.highlighted
                            ? h.kbd.attr("data-slot", "kbd").children("Enter")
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
