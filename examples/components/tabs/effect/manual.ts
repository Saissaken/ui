import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { Input } from "@ui-sdk/effect/input"
import { Tabs } from "@ui-sdk/effect/tabs"
import { Schema } from "effect"

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Tabs(h, {
      props: { defaultValue: "preview", activation: "manual" },
      view: (tabs) =>
        tabs.root(h.div).children(
          tabs
            .list(h.div)
            .attr("aria-label", "Snippet")
            .children(
              tabs.tab(h.button, { value: "preview" }).children("Preview"),
              tabs.tab(h.button, { value: "code" }).children("Code")
            ),
          tabs.present("panel", { value: "preview" })
            ? tabs
                .panel(h.div, { value: "preview" })
                .children("Welcome back, Hollis. You have 3 unread messages.")
            : null,
          tabs.present("panel", { value: "code" })
            ? tabs.panel(h.div, { value: "code" }).children(
                Field(h, {
                  view: (field) =>
                    field.root(h.div).children(
                      field.label(h.label).children("Source"),
                      Input(h, {
                        view: (input) =>
                          input
                            .root(field.control(h.input))
                            .attr(
                              "value",
                              '<Welcome name="Hollis" unread={3} />'
                            ),
                      })
                    ),
                })
              )
            : null
        ),
    }),
})

export { Example }
