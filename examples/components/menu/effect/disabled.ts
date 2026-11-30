import { Html } from "@effect/ui/html"
import { Menu, menuCheckable } from "@ui-sdk/effect/menu"
import { contents } from "@ui-sdk/effect/primitive"
import { formatShortcut } from "@ui-sdk/effect/shortcuts"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const MenuWithChecks = Menu.with(menuCheckable)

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

const check = <M>(h: Html.H<M>) =>
  icon(h).children(h.path.attr("d", "M20 6 9 17l-5-5"))

const formats = [
  { value: "pdf", label: "PDF", disabled: false },
  { value: "docx", label: "Word", disabled: true },
  { value: "markdown", label: "Markdown", disabled: false },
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
    h.div.attr("data-slot", "row").children(
      MenuWithChecks(h, {
        key: "document",
        onEmit: (event) =>
          event._tag === "Action" ? log(`Chose ${event.args[0]}`) : undefined,
        view: (menu) => {
          const autosave = {
            id: "indicator-autosave",
            item: "checkbox-item" as const,
            itemKey: "autosave",
          }
          return contents(h).children(
            menu.trigger(h.button).children("Document"),
            menu.present("content")
              ? menu.content(h.div).children(
                  menu
                    .item(h.div.key("undo"), {
                      value: "undo",
                      shortcut: "mod+z",
                      disabled: true,
                    })
                    .children(
                      "Undo",
                      menu
                        .shortcut(h.span)
                        .children(formatShortcut("mod+z", menu.state.apple))
                    ),
                  menu
                    .item(h.div.key("redo"), {
                      value: "redo",
                      shortcut: "mod+shift+z",
                    })
                    .children(
                      "Redo",
                      menu
                        .shortcut(h.span)
                        .children(
                          formatShortcut("mod+shift+z", menu.state.apple)
                        )
                    ),
                  menu.separator(h.div.key("separator-1")),
                  menu
                    .checkboxItem(h.div.key("autosave"), {
                      value: "autosave",
                      defaultChecked: true,
                      disabled: true,
                    })
                    .children(
                      menu.present("item-indicator", autosave)
                        ? menu
                            .itemIndicator(h.span, autosave)
                            .children(check(h))
                        : null,
                      "Autosave"
                    ),
                  menu.separator(h.div.key("separator-2")),
                  menu
                    .radioGroup(h.div.key("export"), {
                      id: "export",
                      name: "export",
                      defaultValue: "pdf",
                    })
                    .children(
                      menu
                        .groupLabel(h.div, { id: "export", group: "export" })
                        .children("Export as"),
                      ...formats.map((format) => {
                        const indicator = {
                          id: `indicator-${format.value}`,
                          item: "radio-item" as const,
                          itemKey: format.value,
                          group: "export",
                        }
                        return menu
                          .radioItem(h.div.key(format.value), {
                            value: format.value,
                            group: "export",
                            disabled: format.disabled,
                          })
                          .children(
                            menu.present("item-indicator", indicator)
                              ? menu
                                  .itemIndicator(h.span, indicator)
                                  .children(check(h))
                              : null,
                            format.label
                          )
                      })
                    ),
                  menu.separator(h.div.key("separator-3")),
                  MenuWithChecks(h, {
                    key: "move",
                    props: { parent: menu.api },
                    view: (sub) =>
                      contents(h).children(
                        sub
                          .trigger(h.div, { disabled: true })
                          .children(
                            "Move to",
                            icon(h).children(h.path.attr("d", "m9 18 6-6-6-6"))
                          ),
                        sub.present("content")
                          ? sub
                              .content(h.div)
                              .children(sub.item(h.div).children("Archive"))
                          : null
                      ),
                  })
                )
              : null
          )
        },
      }),
      MenuWithChecks(h, {
        key: "locked",
        view: (menu) =>
          contents(h).children(
            menu.trigger(h.button, { disabled: true }).children("Locked"),
            menu.present("content")
              ? menu
                  .content(h.div)
                  .children(menu.item(h.div).children("Unlock"))
              : null
          ),
      })
    ),
})

export { Example }
