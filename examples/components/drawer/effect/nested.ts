import { Html } from "@effect/ui/html"
import { Drawer } from "@ui-sdk/effect/drawer"
import { Field } from "@ui-sdk/effect/field"
import { Input } from "@ui-sdk/effect/input"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const details = [
  { term: "Email", value: "hollis@example.com" },
  { term: "Password", value: "Changed 3 months ago" },
  { term: "Two-factor", value: "On" },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Drawer(h, {
      view: (drawer) => {
        const password = Drawer(h, {
          view: (inner) => {
            const panel = inner.content(h.div).children(
              h.div.attrs({ "data-slot": "grip", "aria-hidden": "true" }),
              h.div
                .attr("data-slot", "stack")
                .children(
                  inner.title(h.h2).children("Change password"),
                  inner.description(h.p).children("Use at least 12 characters.")
                ),
              Field(h, {
                view: (field) =>
                  field.root(h.div).children(
                    field.label(h.label).children("New password"),
                    Input(h, {
                      view: (input) =>
                        input
                          .root(field.control(h.input))
                          .attr("type", "password"),
                    })
                  ),
              }),
              h.div
                .attr("data-slot", "stack")
                .children(
                  inner
                    .close(h.button)
                    .attr("data-variant", "solid")
                    .children("Update")
                )
            )
            return contents(h).children(
              inner.trigger(h.button).children("Change Password"),
              inner.present("backdrop") ? inner.backdrop(h.div) : null,
              inner.present("content")
                ? inner.present("viewport")
                  ? inner.viewport(h.div).children(panel)
                  : panel
                : null
            )
          },
        })
        const panel = drawer
          .content(h.div)
          .children(
            h.div.attrs({ "data-slot": "grip", "aria-hidden": "true" }),
            h.div
              .attr("data-slot", "stack")
              .children(
                drawer.title(h.h2).children("Account"),
                drawer.description(h.p).children("Manage how you sign in.")
              ),
            h.dl.children(
              ...details.map((detail) =>
                h.div
                  .key(detail.term)
                  .attr("data-slot", "row")
                  .children(
                    h.dt.children(detail.term),
                    h.dd.children(detail.value)
                  )
              )
            ),
            h.div
              .attr("data-slot", "stack")
              .children(
                password,
                drawer
                  .close(h.button)
                  .attr("data-variant", "solid")
                  .children("Done")
              )
          )
        return contents(h).children(
          drawer.trigger(h.button).children("Account"),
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
