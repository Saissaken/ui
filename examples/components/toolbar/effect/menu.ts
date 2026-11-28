import { Html } from "@effect/ui/html"
import { Menu } from "@ui-sdk/effect/menu"
import { contents } from "@ui-sdk/effect/primitive"
import { Toolbar } from "@ui-sdk/effect/toolbar"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Log,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) => $.emit(message),
  view: (h) =>
    Toolbar(h, {
      view: (toolbar) =>
        toolbar
          .root(h.div)
          .attr("aria-label", "Document")
          .children(
            toolbar
              .button(h.button.key("save"))
              .on("click", () => log("Saved"))
              .children("Save"),
            Menu(h, {
              key: "share",
              onEmit: (event) =>
                event._tag === "Action"
                  ? log(`Shared by ${event.args[0]}`)
                  : undefined,
              view: (menu) =>
                contents(h).children(
                  menu.trigger(toolbar.button(h.button)).children(
                    "Share",
                    h.svg
                      .attrs({
                        viewBox: "0 0 24 24",
                        fill: "none",
                        stroke: "currentColor",
                        "stroke-width": "2",
                        "stroke-linecap": "round",
                        "stroke-linejoin": "round",
                        "aria-hidden": "true",
                      })
                      .children(h.path.attr("d", "m6 9 6 6 6-6"))
                  ),
                  menu.present("content")
                    ? menu
                        .content(h.div)
                        .children(
                          menu
                            .item(h.div.key("email"), { value: "email" })
                            .children("Email"),
                          menu
                            .item(h.div.key("link"), { value: "link" })
                            .children("Copy Link")
                        )
                    : null
                ),
            }),
            toolbar
              .button(h.button.key("print"))
              .on("click", () => log("Printed"))
              .children("Print")
          ),
    }),
})

export { Example }
