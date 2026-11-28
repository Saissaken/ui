import { Html } from "@effect/ui/html"
import { Dialog } from "@ui-sdk/effect/dialog"
import { Field } from "@ui-sdk/effect/field"
import { Input } from "@ui-sdk/effect/input"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Dialog(h, {
      view: (dialog) =>
        contents(h).children(
          dialog.trigger(h.button).children("Account"),
          dialog.present("backdrop") ? dialog.backdrop(h.div) : null,
          dialog.present("content")
            ? dialog.content(h.div).children(
                h.div
                  .attr("data-slot", "stack")
                  .children(
                    dialog.title(h.h2).children("Account"),
                    dialog.description(h.p).children("Manage how you sign in.")
                  ),
                h.div.attr("data-slot", "card").children(
                  h.div
                    .attr("data-slot", "stack")
                    .children(
                      h.span.children("Password"),
                      h.span
                        .attr("data-slot", "hint")
                        .children("Last changed 3 months ago")
                    ),
                  Dialog(h, {
                    view: (inner) =>
                      contents(h).children(
                        inner.trigger(h.button).children("Change Password"),
                        inner.present("backdrop")
                          ? inner.backdrop(h.div)
                          : null,
                        inner.present("content")
                          ? inner.content(h.div).children(
                              h.div
                                .attr("data-slot", "stack")
                                .children(
                                  inner.title(h.h2).children("Change password"),
                                  inner
                                    .description(h.p)
                                    .children("Use at least 12 characters.")
                                ),
                              Field(h, {
                                view: (field) =>
                                  field.root(h.div).children(
                                    field
                                      .label(h.label)
                                      .children("New password"),
                                    Input(h, {
                                      view: (input) =>
                                        input
                                          .root(field.control(h.input))
                                          .attr("type", "password"),
                                    })
                                  ),
                              }),
                              h.div
                                .attr("data-slot", "row")
                                .children(
                                  inner.close(h.button).children("Cancel"),
                                  inner
                                    .close(h.button)
                                    .attr("data-variant", "solid")
                                    .children("Update")
                                )
                            )
                          : null
                      ),
                  })
                ),
                h.div
                  .attr("data-slot", "row")
                  .children(
                    dialog
                      .close(h.button)
                      .attr("data-variant", "solid")
                      .children("Done")
                  )
              )
            : null
        ),
    }),
})

export { Example }
