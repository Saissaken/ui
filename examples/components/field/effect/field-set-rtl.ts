import { Html } from "@effect/ui/html"
import { Field, FieldSet } from "@ui-sdk/effect/field"
import { Input } from "@ui-sdk/effect/input"
import { Schema } from "effect"

const fields = [
  { name: "street", label: "الشارع" },
  { name: "city", label: "المدينة" },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    FieldSet(h, {
      view: (set) =>
        set
          .set(h.fieldset)
          .attr("dir", "rtl")
          .children(
            set.legend(h.legend).children("العنوان"),
            set.description(h.p).children("نحتاج عنوانك لتوصيل طلبك."),
            ...fields.map(({ name, label }) =>
              Field(h, {
                key: name,
                props: { name },
                view: (field) =>
                  field.root(h.div).children(
                    field.label(h.label).children(label),
                    Input(h, {
                      view: (input) => input.root(field.control(h.input)),
                    })
                  ),
              })
            )
          ),
    }),
})

export { Example }
