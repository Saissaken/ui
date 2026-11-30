import { Html } from "@effect/ui/html"
import { Menu, menuCheckable } from "@ui-sdk/effect/menu"
import { Menubar } from "@ui-sdk/effect/menubar"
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

const chevron = <M>(h: Html.H<M>) =>
  icon(h).children(h.path.attr("d", "m9 18 6-6-6-6"))

const check = <M>(h: Html.H<M>) =>
  icon(h).children(h.path.attr("d", "M20 6 9 17l-5-5"))

const recent = ["Q3 roadmap", "Launch checklist", "Offsite notes"]
const formats = ["PDF", "Markdown", "HTML"]
const appearances = ["Light", "Dark", "System"]

type Entry = {
  value: string
  label: string
  shortcut?: string
  disabled?: boolean
}

const edits: Array<Entry | null> = [
  { value: "Undo", label: "Undo", shortcut: "mod+z", disabled: true },
  { value: "Redo", label: "Redo", shortcut: "mod+shift+z" },
  null,
  { value: "Cut", label: "Cut", shortcut: "mod+x" },
  { value: "Copy", label: "Copy", shortcut: "mod+c" },
  { value: "Paste", label: "Paste", shortcut: "mod+v" },
  null,
  { value: "Find", label: "Find…", shortcut: "mod+f" },
]

const checks = [
  { value: "Ruler", label: "Show Ruler", defaultChecked: false },
  { value: "Word count", label: "Show Word Count", defaultChecked: true },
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
    Menubar(h, {
      view: (bar) =>
        bar.root(h.div).children(
          MenuWithChecks(h, {
            key: "file",
            props: { menubar: () => bar.api },
            onEmit: (event) =>
              event._tag === "Action"
                ? log(`Chose ${event.args[0]}`)
                : undefined,
            view: (menu) => {
              const item = (entry: Entry) =>
                menu
                  .item(h.div.key(entry.value), {
                    value: entry.value,
                    shortcut: entry.shortcut,
                  })
                  .children(
                    entry.label,
                    entry.shortcut
                      ? menu
                          .shortcut(h.span)
                          .children(
                            formatShortcut(entry.shortcut, menu.state.apple)
                          )
                      : null
                  )
              const sub = (
                key: string,
                label: string,
                items: Array<{ value: string; label: string }>
              ) =>
                MenuWithChecks(h, {
                  key,
                  props: { parent: menu.api },
                  view: (sub) =>
                    contents(h).children(
                      sub.trigger(h.div).children(label, chevron(h)),
                      sub.present("content")
                        ? sub.content(h.div).children(
                            ...items.map((entry) =>
                              sub
                                .item(h.div.key(entry.value), {
                                  value: entry.value,
                                })
                                .children(entry.label)
                            )
                          )
                        : null
                    ),
                })
              return contents(h).children(
                menu.trigger(h.button).children("File"),
                menu.present("content")
                  ? menu.content(h.div).children(
                      item({
                        value: "New document",
                        label: "New Document",
                        shortcut: "mod+n",
                      }),
                      item({
                        value: "Open",
                        label: "Open…",
                        shortcut: "mod+o",
                      }),
                      sub(
                        "recent",
                        "Open Recent",
                        recent.map((name) => ({ value: name, label: name }))
                      ),
                      menu.separator(h.div.key("separator")),
                      sub(
                        "export",
                        "Export",
                        formats.map((format) => ({
                          value: `Export as ${format}`,
                          label: format,
                        }))
                      ),
                      item({
                        value: "Print",
                        label: "Print…",
                        shortcut: "mod+p",
                      })
                    )
                  : null
              )
            },
          }),
          MenuWithChecks(h, {
            key: "edit",
            props: { menubar: () => bar.api },
            onEmit: (event) =>
              event._tag === "Action"
                ? log(`Chose ${event.args[0]}`)
                : undefined,
            view: (menu) =>
              contents(h).children(
                menu.trigger(h.button).children("Edit"),
                menu.present("content")
                  ? menu.content(h.div).children(
                      ...edits.map((entry, index) =>
                        entry === null
                          ? menu.separator(h.div.key(`separator-${index}`))
                          : menu
                              .item(h.div.key(entry.value), {
                                value: entry.value,
                                shortcut: entry.shortcut,
                                disabled: entry.disabled,
                              })
                              .children(
                                entry.label,
                                entry.shortcut
                                  ? menu
                                      .shortcut(h.span)
                                      .children(
                                        formatShortcut(
                                          entry.shortcut,
                                          menu.state.apple
                                        )
                                      )
                                  : null
                              )
                      )
                    )
                  : null
              ),
          }),
          MenuWithChecks(h, {
            key: "view",
            props: { menubar: () => bar.api },
            onEmit: (event) =>
              event._tag === "CheckedChange"
                ? log(`${event.args[1].value} ${event.args[0] ? "on" : "off"}`)
                : event._tag === "ValueChange"
                  ? log(`${event.args[0]} appearance`)
                  : undefined,
            view: (menu) =>
              contents(h).children(
                menu.trigger(h.button).children("View"),
                menu.present("content")
                  ? menu.content(h.div).children(
                      ...checks.map((entry) => {
                        const indicator = {
                          id: `indicator-${entry.value}`,
                          item: "checkbox-item" as const,
                          itemKey: entry.value,
                        }
                        return menu
                          .checkboxItem(h.div.key(entry.value), {
                            value: entry.value,
                            defaultChecked: entry.defaultChecked,
                          })
                          .children(
                            menu.present("item-indicator", indicator)
                              ? menu
                                  .itemIndicator(h.span, indicator)
                                  .children(check(h))
                              : null,
                            entry.label
                          )
                      }),
                      menu.separator(h.div.key("separator")),
                      menu
                        .radioGroup(h.div.key("appearance"), {
                          id: "appearance",
                          name: "appearance",
                          defaultValue: "System",
                        })
                        .children(
                          menu
                            .groupLabel(h.div, {
                              id: "appearance",
                              group: "appearance",
                            })
                            .children("Appearance"),
                          ...appearances.map((appearance) => {
                            const indicator = {
                              id: `indicator-${appearance}`,
                              item: "radio-item" as const,
                              itemKey: appearance,
                              group: "appearance",
                            }
                            return menu
                              .radioItem(h.div.key(appearance), {
                                value: appearance,
                                group: "appearance",
                              })
                              .children(
                                menu.present("item-indicator", indicator)
                                  ? menu.itemIndicator(h.span, indicator)
                                  : null,
                                appearance
                              )
                          })
                        )
                    )
                  : null
              ),
          })
        ),
    }),
})

export { Example }
