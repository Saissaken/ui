import { Html } from "@effect/ui/html"
import { Listbox } from "@ui-sdk/effect/listbox"
import { Schema } from "effect"

const views = [
  { value: "day", label: "יום" },
  { value: "week", label: "שבוע" },
  { value: "month", label: "חודש" },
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
      Listbox(h, {
        props: { orientation: "horizontal", defaultValue: "day" },
        view: (listbox) =>
          listbox
            .root(h.div)
            .attr("aria-label", "תצוגה")
            .children(
              ...views.map((view) =>
                listbox
                  .item(h.div.key(view.value), { value: view.value })
                  .children(view.label)
              )
            ),
      })
    ),
})

export { Example }
