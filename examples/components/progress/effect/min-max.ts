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
      props: { value: 3, min: 1, max: 5 },
      view: (progress) =>
        progress
          .root(h.div)
          .children(
            progress.label(h.span).children("Account setup, step 3 of 5"),
            progress.value(h.span).children(progress.stateOf("value").text),
            progress.track(h.div).children(progress.indicator(h.div))
          ),
    }),
})

export { Example }
