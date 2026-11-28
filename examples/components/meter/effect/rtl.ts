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
    h.div.attr("dir", "rtl").children(
      Meter(h, {
        props: { value: 68, locale: "ar-EG" },
        view: (meter) =>
          meter
            .root(h.div)
            .children(
              meter.label(h.span).children("مساحة التخزين"),
              meter.value(h.span).children(meter.stateOf("value").text),
              meter.track(h.div).children(meter.indicator(h.div))
            ),
      })
    ),
})

export { Example }
