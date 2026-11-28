import { Html } from "@effect/ui/html"
import { SegmentedControl } from "@ui-sdk/effect/segmented-control"
import { Schema } from "effect"

const controls = [
  {
    label: "Theme",
    defaultValue: "system",
    disabled: true,
    items: [
      { value: "light", label: "Light", disabled: false },
      { value: "dark", label: "Dark", disabled: false },
      { value: "system", label: "System", disabled: false },
    ],
  },
  {
    label: "Billing period",
    defaultValue: "monthly",
    disabled: false,
    items: [
      { value: "monthly", label: "Monthly", disabled: false },
      { value: "yearly", label: "Yearly", disabled: false },
      { value: "lifetime", label: "Lifetime", disabled: true },
    ],
  },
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
      ...controls.map((options) =>
        SegmentedControl(h, {
          key: options.label,
          props: {
            defaultValue: options.defaultValue,
            disabled: options.disabled,
          },
          view: (control) =>
            control
              .root(h.div)
              .attr("aria-label", options.label)
              .children(
                control.present("indicator") ? control.indicator(h.span) : null,
                ...options.items.flatMap((option) => {
                  const item = {
                    value: option.value,
                    disabled: option.disabled,
                  }
                  return [
                    control
                      .item(h.button.key(option.value), item)
                      .children(option.label),
                    control.input(h.input.key(`${option.value}-input`), item),
                  ]
                })
              ),
        })
      )
    ),
})

export { Example }
