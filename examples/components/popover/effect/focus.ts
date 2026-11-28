import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { Input } from "@ui-sdk/effect/input"
import { Popover } from "@ui-sdk/effect/popover"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const publish = { initialFocus: "[data-autofocus]" }
const status = { initialFocus: "none", finalFocus: "none" } as const

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attr("data-slot", "row").children(
      Popover(h, {
        key: "rename",
        view: (popover) =>
          contents(h).children(
            popover.trigger(h.button).children("Rename"),
            popover.present("content")
              ? popover.content(h.div).children(
                  popover.title(h.h2).children("Rename file"),
                  popover
                    .description(h.p)
                    .children("Focus starts in the first field."),
                  Field(h, {
                    view: (field) =>
                      field.root(h.div).children(
                        field.label(h.label).children("Name"),
                        Input(h, {
                          props: { defaultValue: "Q3 roadmap.pdf" },
                          view: (input) => input.root(field.control(h.input)),
                        })
                      ),
                  }),
                  h.div
                    .attr("data-slot", "row")
                    .children(
                      popover.close(h.button).children("Cancel"),
                      popover
                        .close(h.button)
                        .attr("data-variant", "solid")
                        .children("Save")
                    )
                )
              : null
          ),
      }),
      Popover(h, {
        key: "publish",
        view: (popover) =>
          contents(h).children(
            popover.trigger(h.button).children("Publish"),
            popover.present("content", publish)
              ? popover.content(h.div, publish).children(
                  popover.title(h.h2).children("Publish changes?"),
                  popover
                    .description(h.p)
                    .children("Focus starts on Publish, not Cancel."),
                  h.div.attr("data-slot", "row").children(
                    popover.close(h.button).children("Cancel"),
                    popover
                      .close(h.button)
                      .attrs({
                        "data-autofocus": "",
                        "data-variant": "solid",
                      })
                      .children("Publish")
                  )
                )
              : null
          ),
      }),
      Popover(h, {
        key: "status",
        view: (popover) =>
          contents(h).children(
            popover.trigger(h.button).children("Status"),
            popover.present("content", status)
              ? popover
                  .content(h.div, status)
                  .children(
                    popover.title(h.h2).children("All systems normal"),
                    popover
                      .description(h.p)
                      .children("Focus stays on the trigger.")
                  )
              : null
          ),
      })
    ),
})

export { Example }
