import { Html } from "@effect/ui/html"
import { createDialogController, Dialog } from "@ui-sdk/effect/dialog"
import { Field } from "@ui-sdk/effect/field"
import { Input } from "@ui-sdk/effect/input"
import { Menu } from "@ui-sdk/effect/menu"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const rename = createDialogController()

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
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    contents(h).children(
      Menu(h, {
        key: "menu",
        view: (menu) =>
          contents(h).children(
            menu
              .trigger(h.button)
              .attr("aria-label", "File actions")
              .children(
                icon(h).children(
                  h.circle.attrs({ cx: "12", cy: "12", r: "1" }),
                  h.circle.attrs({ cx: "19", cy: "12", r: "1" }),
                  h.circle.attrs({ cx: "5", cy: "12", r: "1" })
                )
              ),
            menu.present("content")
              ? menu.content(h.div).children(
                  menu
                    .item(h.div.key("rename"), {
                      onSelect: () => rename.open(),
                    })
                    .children(
                      icon(h).children(
                        h.path.attr(
                          "d",
                          "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"
                        ),
                        h.path.attr("d", "m15 5 4 4")
                      ),
                      "Rename…"
                    ),
                  menu.item(h.div.key("duplicate")).children(
                    icon(h).children(
                      h.rect.attrs({
                        width: "14",
                        height: "14",
                        x: "8",
                        y: "8",
                        rx: "2",
                        ry: "2",
                      }),
                      h.path.attr(
                        "d",
                        "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"
                      )
                    ),
                    "Duplicate"
                  )
                )
              : null
          ),
      }),
      Dialog(h, {
        key: "dialog",
        props: { controller: rename },
        view: (dialog) =>
          contents(h).children(
            dialog.present("backdrop") ? dialog.backdrop(h.div) : null,
            dialog.present("content")
              ? dialog.content(h.div).children(
                  h.div
                    .attr("data-slot", "stack")
                    .children(
                      dialog.title(h.h2).children("Rename file"),
                      dialog
                        .description(h.p)
                        .children("Names must be unique in a folder.")
                    ),
                  Field(h, {
                    view: (field) =>
                      field.root(h.div).children(
                        field.label(h.label).children("Name"),
                        Input(h, {
                          props: { defaultValue: "report.pdf" },
                          view: (input) => input.root(field.control(h.input)),
                        })
                      ),
                  }),
                  h.div
                    .attr("data-slot", "row")
                    .children(
                      dialog.close(h.button).children("Cancel"),
                      dialog
                        .close(h.button, { value: "rename" })
                        .attr("data-variant", "solid")
                        .children("Rename")
                    )
                )
              : null
          ),
      })
    ),
})

export { Example }
