import { Html } from "@effect/ui/html"
import { Meter } from "@ui-sdk/effect/meter"
import { Schema } from "effect"

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Meter(h, {
      props: { value: 91 },
      view: (meter) =>
        meter
          .root(h.div)
          .children(
            meter.label(h.span).children("Disk"),
            meter.value(h.span).children(`${meter.stateOf("value").text} used`),
            meter
              .track(h.span)
              .children(
                meter
                  .indicator(h.div)
                  .attr(
                    "data-variant",
                    meter.stateOf("indicator").percent >= 90
                      ? "destructive"
                      : undefined
                  )
              )
          ),
    }),
})

export { Example }
