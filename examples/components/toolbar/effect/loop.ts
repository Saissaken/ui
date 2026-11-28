import { Html } from "@effect/ui/html"
import { Toolbar } from "@ui-sdk/effect/toolbar"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const labels = ["First", "Previous", "Next", "Last"]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Log,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) => $.emit(message),
  view: (h) =>
    Toolbar(h, {
      props: { loop: false },
      view: (toolbar) =>
        toolbar
          .root(h.div)
          .attr("aria-label", "Pages")
          .children(
            ...labels.map((label) =>
              toolbar
                .button(h.button.key(label))
                .on("click", () => log(`${label} page`))
                .children(label)
            )
          ),
    }),
})

export { Example }
