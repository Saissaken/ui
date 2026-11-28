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
      props: { value: 56 },
      view: (progress) =>
        progress
          .root(h.div)
          .children(
            progress.label(h.span).children("Upload progress"),
            progress.value(h.span).children(progress.stateOf("value").text),
            progress.track(h.div).children(progress.indicator(h.div))
          ),
    }),
})

export { Example }
