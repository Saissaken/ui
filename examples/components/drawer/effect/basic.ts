import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Drawer } from "@ui-sdk/effect/drawer"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const goal = { initial: 350, min: 200, max: 400, step: 10 }

const Message = UiSchema.TaggedEnum({ Stepped: { by: Schema.Number } })

const icon = <M>(h: Html.H<M>) =>
  h.svg.attrs({
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
  })

const Example = Html.component({
  name: "Example",
  model: Schema.Number,
  message: Message,
}).make({
  init: () => goal.initial,
  update: ($, message) =>
    Message.match(message, { Stepped: ({ by }) => $.set($.model + by) }),
  view: (h, calories) =>
    Drawer(h, {
      view: (drawer) => {
        const panel = drawer.content(h.div).children(
          h.div.attrs({ "data-slot": "grip", "aria-hidden": "true" }),
          h.div
            .attr("data-slot", "stack")
            .children(
              drawer.title(h.h2).children("Move goal"),
              drawer.description(h.p).children("Set your daily activity goal.")
            ),
          h.div.attr("data-slot", "row").children(
            h.button
              .attrs({ type: "button", "aria-label": "Decrease" })
              .disabled(calories <= goal.min)
              .on("click", () => Message.Stepped({ by: -goal.step }))
              .children(icon(h).children(h.path.attr("d", "M5 12h14"))),
            h.div
              .attr("data-slot", "stack")
              .children(
                h.div.attr("aria-live", "polite").children(String(calories)),
                h.div.attr("data-slot", "hint").children("Calories/day")
              ),
            h.button
              .attrs({ type: "button", "aria-label": "Increase" })
              .disabled(calories >= goal.max)
              .on("click", () => Message.Stepped({ by: goal.step }))
              .children(
                icon(h).children(
                  h.path.attr("d", "M5 12h14"),
                  h.path.attr("d", "M12 5v14")
                )
              )
          ),
          h.div
            .attr("data-slot", "stack")
            .children(
              drawer
                .close(h.button, { value: "submit" })
                .attr("data-variant", "solid")
                .children("Submit"),
              drawer.close(h.button).children("Cancel")
            )
        )
        return contents(h).children(
          drawer.trigger(h.button).children("Open Drawer"),
          drawer.present("backdrop") ? drawer.backdrop(h.div) : null,
          drawer.present("content")
            ? drawer.present("viewport")
              ? drawer.viewport(h.div).children(panel)
              : panel
            : null
        )
      },
    }),
})

export { Example }
