import { Html } from "@effect/ui/html"
import { Progress } from "@ui-sdk/effect/progress"
import { Schema } from "effect"

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Progress(h, {
      props: { value: null },
      view: (progress) =>
        progress
          .root(h.div)
          .children(
            progress.label(h.span).children("Connecting to server"),
            progress.track(h.div).children(progress.indicator(h.div))
          ),
    }),
})

export { Example }
