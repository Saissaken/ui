import { Html } from "@effect/ui/html"
import { Field, FieldGroup, FieldSet } from "@ui-sdk/effect/field"
import { Input } from "@ui-sdk/effect/input"
import { Schema } from "effect"

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) => {
    const textField = (name: string, label: string, autocomplete: string) =>
      Field(h, {
        key: name,
        props: { name },
        view: (field) =>
          field.root(h.div).children(
            field.label(h.label).children(label),
            Input(h, {
              view: (input) =>
                input
                  .root(field.control(h.input))
                  .attr("autocomplete", autocomplete),
            })
          ),
      })
    return FieldSet(h, {
      view: (set) =>
        set.set(h.fieldset).children(
          set.legend(h.legend).children("Address"),
          set
            .description(h.p)
            .children("We need your address to deliver your order."),
          FieldGroup(h, {
            view: (group) =>
              group
                .group(h.div)
                .children(
                  textField("street", "Street address", "street-address"),
                  h.div
                    .attr("data-slot", "grid")
                    .children(
                      textField("city", "City", "address-level2"),
                      textField("postal-code", "Postal code", "postal-code")
                    )
                ),
          })
        ),
    })
  },
})

export { Example }
