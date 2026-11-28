import { Html } from "@effect/ui/html"
import { Checkbox } from "@ui-sdk/effect/checkbox"
import { contents } from "@ui-sdk/effect/primitive"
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

const plus = <M>(h: Html.H<M>) =>
  icon(h).children(h.path.attr("d", "M5 12h14"), h.path.attr("d", "M12 5v14"))

const topics = [
  { value: "design", label: "Design", checked: true },
  { value: "engineering", label: "Engineering", checked: false },
  { value: "marketing", label: "Marketing", checked: false },
  { value: "sales", label: "Sales", checked: false },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.fieldset.children(
      h.legend("Topics you follow"),
      h.div.attr("data-slot", "row").children(
        ...topics.map((topic) =>
          Checkbox(h, {
            key: topic.value,
            props: {
              name: "topics",
              value: topic.value,
              defaultChecked: topic.checked,
            },
            view: (checkbox) =>
              contents(h).children(
                checkbox
                  .root(h.button)
                  .children(
                    checkbox.state.checked ? check(h) : plus(h),
                    topic.label
                  ),
                checkbox.input(h.input)
              ),
          })
        )
      )
    ),
})

export { Example }
