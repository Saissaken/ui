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
      props: { value: 18 },
      view: (progress) => {
        const value = progress.stateOf("value")
        const indicator = progress.stateOf("indicator")
        return progress
          .root(h.div)
          .children(
            progress.label(h.span).children("Battery"),
            progress
              .value(h.span)
              .children(
                value.status === "complete"
                  ? "Charged"
                  : `${value.text} charged`
              ),
            progress
              .track(h.span)
              .children(
                progress
                  .indicator(h.div)
                  .attr(
                    "data-variant",
                    (indicator.percent ?? 0) < 20 ? "destructive" : undefined
                  )
              )
          )
      },
    }),
})

export { Example }
