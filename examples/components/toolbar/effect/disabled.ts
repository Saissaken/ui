import { Html } from "@effect/ui/html"
import { Toolbar } from "@ui-sdk/effect/toolbar"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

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
      view: (toolbar) =>
        toolbar
          .root(h.div)
          .attr("aria-label", "Message")
          .children(
            toolbar
              .button(h.button.key("reply"))
              .on("click", () => log("Reply"))
              .children("Reply"),
            toolbar
              .button(h.button.key("archive"), { disabled: true })
              .on("click", () => log("Archive"))
              .children("Archive"),
            toolbar
              .button(h.button.key("delete"), {
                disabled: true,
                focusableWhenDisabled: false,
              })
              .on("click", () => log("Delete"))
              .children("Delete")
          ),
    }),
})

export { Example }
