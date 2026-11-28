import { Html } from "@effect/ui/html"
import { Listbox } from "@ui-sdk/effect/listbox"
import { Schema } from "effect"

const sizes = [
  { value: "xs", label: "XS" },
  { value: "s", label: "S" },
  { value: "m", label: "M" },
  { value: "l", label: "L" },
  { value: "xl", label: "XL", disabled: true },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Listbox(h, {
      props: { orientation: "horizontal", loop: false, defaultValue: "m" },
      view: (listbox) =>
        listbox
          .root(h.div)
          .attr("aria-label", "Size")
          .children(
            ...sizes.map((size) =>
              listbox
                .item(h.div.key(size.value), {
                  value: size.value,
                  disabled: size.disabled,
                })
                .children(size.label)
            )
          ),
    }),
})

export { Example }
