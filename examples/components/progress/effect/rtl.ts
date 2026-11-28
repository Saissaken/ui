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
    h.div.attr("dir", "rtl").children(
      Progress(h, {
        props: { value: 56, locale: "ar-EG" },
        view: (progress) =>
          progress
            .root(h.div)
            .children(
              progress.label(h.span).children("تقدم الرفع"),
              progress.value(h.span).children(progress.stateOf("value").text),
              progress.track(h.div).children(progress.indicator(h.div))
            ),
      })
    ),
})

export { Example }
