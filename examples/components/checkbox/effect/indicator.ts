import { Html } from "@effect/ui/html"
import { Checkbox } from "@ui-sdk/effect/checkbox"
import { Schema } from "effect"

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

const check = <M>(h: Html.H<M>) =>
  icon(h).children(h.path.attr("d", "M20 6 9 17l-5-5"))

const tasks = [
  { label: "Write the release notes", done: false },
  { label: "Update the changelog", done: true },
  { label: "Tag the release", done: false },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attr("data-slot", "stack").children(
      ...tasks.map((task) =>
        Checkbox(h, {
          key: task.label,
          props: { defaultChecked: task.done },
          view: (checkbox) =>
            h.label
              .attr("data-slot", "label")
              .children(
                checkbox
                  .root(h.button)
                  .children(
                    checkbox.present("indicator")
                      ? checkbox.indicator(h.span).children(check(h))
                      : null
                  ),
                checkbox.input(h.input),
                task.label
              ),
        })
      )
    ),
})

export { Example }
