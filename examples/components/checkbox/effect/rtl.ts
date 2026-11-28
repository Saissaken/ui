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

const options = [
  { label: "قبول الشروط والأحكام", checked: false },
  { label: "تفعيل الإشعارات", checked: true },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attrs({ "data-slot": "stack", dir: "rtl" }).children(
      ...options.map((option) =>
        Checkbox(h, {
          key: option.label,
          props: { defaultChecked: option.checked },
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
                option.label
              ),
        })
      )
    ),
})

export { Example }
