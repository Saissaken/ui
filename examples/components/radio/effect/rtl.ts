import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { RadioGroup } from "@ui-sdk/effect/radio"
import { Schema } from "effect"

const speeds = [
  { value: "standard", label: "عادي" },
  { value: "express", label: "سريع" },
  { value: "overnight", label: "خلال ليلة" },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attr("dir", "rtl").children(
      Field(h, {
        view: (field) =>
          field.root(h.div).children(
            field.label(h.label).children("سرعة الشحن"),
            RadioGroup(h, {
              props: { defaultValue: "express" },
              view: (group) =>
                group.group(h.div).children(
                  ...speeds.map((speed) => {
                    const value = speed.value
                    return h.label
                      .key(value)
                      .attr("data-slot", "label")
                      .children(
                        group
                          .root(h.button, { value })
                          .children(
                            group.present("indicator", { value })
                              ? group.indicator(h.span, { value })
                              : null
                          ),
                        group.input(h.input, { value }),
                        speed.label
                      )
                  })
                ),
            })
          ),
      })
    ),
})

export { Example }
