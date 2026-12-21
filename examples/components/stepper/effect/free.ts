import { Html } from "effect/ui/html"
import { Stepper } from "@ui-sdk/effect/stepper"
import { Schema } from "effect"

const steps = [
  { value: "basics", title: "Basics" },
  { value: "details", title: "Details" },
  { value: "media", title: "Media" },
  { value: "publish", title: "Publish" },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Stepper(h, {
      props: { linear: false, defaultValue: "details" },
      view: (stepper) =>
        stepper
          .root(h.div)
          .attr("aria-label", "New listing")
          .children(
            stepper.list(h.ol).children(
              ...steps.map((step, index) => {
                const value = { value: step.value }
                return stepper
                  .item(h.li.key(step.value), value)
                  .children(
                    stepper
                      .trigger(h.button, value)
                      .children(
                        stepper
                          .indicator(h.span, value)
                          .children(String(index + 1))
                      ),
                    stepper.title(h.div, value).children(step.title),
                    index < steps.length - 1
                      ? stepper.separator(h.div, value)
                      : null
                  )
              })
            ),
            ...steps
              .filter((step) => stepper.present("panel", { value: step.value }))
              .map((step) =>
                stepper
                  .panel(h.div.key(step.value), { value: step.value })
                  .children(`${step.title} of the listing.`)
              )
          ),
    }),
})

export { Example }
