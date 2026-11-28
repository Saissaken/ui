import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { Input, InputGroup } from "@ui-sdk/effect/input"
import { Schema } from "effect"

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attrs({ "data-slot": "stack", dir: "rtl" }).children(
      Field(h, {
        key: "field",
        props: { name: "name" },
        view: (field) =>
          field.root(h.div).children(
            field.label(h.label).children("الاسم الكامل"),
            Input(h, {
              view: (input) =>
                input
                  .root(field.control(h.input))
                  .attr("placeholder", "ليلى حسن"),
            }),
            field.description(h.p).children("كما يظهر في ملفك الشخصي.")
          ),
      }),
      InputGroup(h, {
        key: "group",
        view: (group) =>
          group.group(h.div).children(
            Input(h, {
              props: { defaultValue: "حسن" },
              view: (input) =>
                input
                  .root(h.input)
                  .attrs({ type: "search", "aria-label": "بحث" }),
            }),
            group.present("clear")
              ? group
                  .clear(h.button)
                  .attr("aria-label", "مسح البحث")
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
                        h.path.attr("d", "M18 6 6 18"),
                        h.path.attr("d", "m6 6 12 12")
                      )
                  )
              : null
          ),
      })
    ),
})

export { Example }
