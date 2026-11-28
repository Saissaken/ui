import { Html } from "@effect/ui/html"
import { Menu } from "@ui-sdk/effect/menu"
import { contents } from "@ui-sdk/effect/primitive"
import { formatShortcut } from "@ui-sdk/effect/shortcuts"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const chevron = <M>(h: Html.H<M>) =>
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
    .children(h.path.attr("d", "m9 18 6-6-6-6"))

const history = [
  { value: "undo", label: "Undo", shortcut: "mod+z" },
  { value: "redo", label: "Redo", shortcut: "mod+shift+z" },
]

const find = [
  { value: "find", label: "Find…", shortcut: "mod+f" },
  { value: "find-next", label: "Find next", shortcut: "mod+g" },
  { value: "find-previous", label: "Find previous", shortcut: "mod+shift+g" },
]

const cases = [
  { value: "uppercase", label: "Uppercase" },
  { value: "lowercase", label: "Lowercase" },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Log,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) => $.emit(message),
  view: (h) =>
    Menu(h, {
      onEmit: (event) =>
        event._tag === "Action" ? log(`Chose ${event.args[0]}`) : undefined,
      view: (menu) =>
        contents(h).children(
          menu.trigger(h.button).children("Edit"),
          menu.present("content")
            ? menu.content(h.div).children(
                ...history.map((item) =>
                  menu
                    .item(h.div.key(item.value), {
                      value: item.value,
                      shortcut: item.shortcut,
                    })
                    .children(
                      item.label,
                      menu
                        .shortcut(h.span)
                        .children(
                          formatShortcut(item.shortcut, menu.state.apple)
                        )
                    )
                ),
                menu.separator(h.div.key("separator")),
                Menu(h, {
                  key: "find",
                  props: { parent: menu.api },
                  view: (sub) =>
                    contents(h).children(
                      sub.trigger(h.div).children("Find", chevron(h)),
                      sub.present("content")
                        ? sub.content(h.div).children(
                            ...find.map((item) =>
                              sub
                                .item(h.div.key(item.value), {
                                  value: item.value,
                                  shortcut: item.shortcut,
                                })
                                .children(
                                  item.label,
                                  sub
                                    .shortcut(h.span)
                                    .children(
                                      formatShortcut(
                                        item.shortcut,
                                        sub.state.apple
                                      )
                                    )
                                )
                            )
                          )
                        : null
                    ),
                }),
                Menu(h, {
                  key: "transform",
                  props: { parent: menu.api },
                  view: (sub) =>
                    contents(h).children(
                      sub.trigger(h.div).children("Transform", chevron(h)),
                      sub.present("content")
                        ? sub.content(h.div).children(
                            Menu(h, {
                              key: "case",
                              props: { parent: sub.api },
                              view: (inner) =>
                                contents(h).children(
                                  inner
                                    .trigger(h.div)
                                    .children("Case", chevron(h)),
                                  inner.present("content")
                                    ? inner.content(h.div).children(
                                        ...cases.map((item) =>
                                          inner
                                            .item(h.div.key(item.value), {
                                              value: item.value,
                                            })
                                            .children(item.label)
                                        )
                                      )
                                    : null
                                ),
                            }),
                            sub
                              .item(h.div.key("trim"), { value: "trim" })
                              .children("Trim whitespace")
                          )
                        : null
                    ),
                })
              )
            : null
        ),
    }),
})

export { Example }
