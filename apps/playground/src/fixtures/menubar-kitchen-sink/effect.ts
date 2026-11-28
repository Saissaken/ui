import type { View } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { formatShortcut } from "@ui-sdk/core"
import {
  Menu,
  type MenuData,
  type MenuDataItem,
  type MenuOptions,
} from "@ui-sdk/effect/menu"
import { createMenubarController, Menubar } from "@ui-sdk/effect/menubar"
import { contents } from "@ui-sdk/effect/primitive"
import { Toggle, ToggleGroup } from "@ui-sdk/effect/toggle"
import { createToolbarController, Toolbar } from "@ui-sdk/effect/toolbar"
import { Schema } from "effect"
import { mountEffect } from "../../effect/mount"
import * as classes from "./classes"
import { kitchenSink, type Env } from "./shell"
import { menus, type Variant } from "./variants"

type Msg = never
type H = Html.H<Msg>
type MenuParts = Parameters<NonNullable<Parameters<typeof Menu>[1]["view"]>>[0]
type ToolbarParts = Parameters<
  NonNullable<Parameters<typeof Toolbar>[1]["view"]>
>[0]

// A component with no state of its own around a view, one per card.
const stateless = (name: string, view: (h: H) => View.Node<Msg, any>) =>
  Html.component({ name, model: Schema.Null, message: Schema.Never }).make({
    init: () => null,
    update: ($) => $.model,
    view,
  })

// The composed variant's items are another component rendered through a
// toolbar part: a menu trigger, a select trigger, a number field and an
// input. An element takes one part here, so each is the toolbar's own button
// or input, which keeps its place in the arrow keys' order. Toggles and
// toggle groups join the toolbar through its scope, which the other adapters
// pass through context.
function toolbarVariant(variant: Variant, env: Env) {
  const controller = variant.controller ? createToolbarController() : undefined
  if (controller) {
    env.controls([["focus()", () => controller.focus()]])
  }
  const log = (message: string) => () => {
    env.log(message)
    return undefined
  }
  return stateless("ToolbarVariant", (h) =>
    Toolbar(h, {
      props: { ...variant.options, controller },
      view: (toolbar: ToolbarParts) => {
        // Each item takes an id of its own, as the other adapters make one
        // for each part, since parts without one would share it.
        const id = (key: string) => h.id("toolbar-item", key)
        const scope = (disabled: boolean) => () =>
          toolbar.api.internal.scopeIn(disabled)
        const button = (
          label: string,
          props: { disabled?: boolean; focusableWhenDisabled?: boolean } = {},
          groupDisabled = false
        ) =>
          toolbar
            .button(h.button.key(label), {
              id: id(label),
              ...props,
              groupDisabled,
            })
            .class(classes.item)
            .on("click", log(label.toLowerCase()))
            .children(label)
        const items: View.Children<Msg> =
          variant.content === "basic"
            ? [
                ToggleGroup(h, {
                  key: "style",
                  props: {
                    multiple: true,
                    toolbar: scope(false),
                    onValueChange: (value: string[]) =>
                      env.log(`style [${value}]`),
                  },
                  view: (group) =>
                    group
                      .group(h.div)
                      .class(classes.group)
                      .attr("aria-label", "Style")
                      .children(
                        ...["bold", "italic"].map((value) =>
                          Toggle(h, {
                            key: value,
                            props: {
                              value,
                              group: () => group.api,
                              toolbar: scope(false),
                            },
                            view: (toggle) =>
                              toggle
                                .root(h.button)
                                .class(classes.item)
                                .children(value === "bold" ? "Bold" : "Italic"),
                          })
                        )
                      ),
                }),
                toolbar
                  .separator(h.div.key("separator"))
                  .class(classes.separator),
                button("Undo"),
                button("Redo", {
                  disabled: true,
                  focusableWhenDisabled: !variant.skipDisabled,
                }),
                toolbar
                  .link(h.a.key("help"), { id: id("help") })
                  .class(classes.item)
                  .attr("href", "#kitchen-sink-help")
                  .children("Help"),
              ]
            : variant.content === "composed"
              ? [
                  toolbar
                    .button(h.button.key("font"), { id: id("font") })
                    .class(classes.item)
                    .children("Font"),
                  toolbar
                    .button(h.button.key("zoom"), { id: id("zoom") })
                    .class(classes.item)
                    .attr("aria-label", "Zoom")
                    .children("100%"),
                  toolbar
                    .input(h.input.key("size"), { id: id("size") })
                    .class(classes.input)
                    .attrs({ "aria-label": "Size", value: "14" }),
                  toolbar
                    .input(h.input.key("find"), { id: id("find") })
                    .class(classes.input)
                    .attrs({ "aria-label": "Find", placeholder: "Find" }),
                ]
              : variant.content === "groups"
                ? [
                    toolbar
                      .group(h.div.key("clipboard"), { id: id("clipboard") })
                      .class(classes.group)
                      .attr("aria-label", "Clipboard")
                      .children(button("Cut"), button("Copy")),
                    toolbar
                      .separator(h.div.key("separator"))
                      .class(classes.separator),
                    toolbar
                      .group(h.div.key("history"), {
                        id: id("history"),
                        disabled: true,
                      })
                      .class(classes.group)
                      .attr("aria-label", "History")
                      .children(
                        button("Undo", {}, true),
                        button("Redo", {}, true)
                      ),
                    Toggle(h, {
                      key: "wrap",
                      props: {
                        toolbar: scope(false),
                        onPressedChange: (pressed: boolean) =>
                          env.log(`wrap ${pressed}`),
                      },
                      view: (toggle) =>
                        toggle
                          .root(h.button)
                          .class(classes.item)
                          .children("Wrap"),
                    }),
                  ]
                : []
        return toolbar
          .root(h.div)
          .class(classes.bar)
          .attr("aria-label", variant.title)
          .children(...items)
      },
    })
  )
}

const { file, edit, view, profiles } = menus

// The same menus as data, for the data variant.
const data: MenuData[] = [
  [
    ...file.items,
    {
      type: "submenu",
      label: "Share",
      items: file.share.map((label) => ({ value: label, label })),
    },
  ],
  edit.items,
  view.checkboxes.map((item) => ({ type: "checkbox" as const, ...item })),
  [
    {
      type: "radio-group",
      name: "profile",
      defaultValue: "Benoit",
      items: profiles.radios.map((label) => ({ value: label, label })),
    },
  ],
]

// A menu's trigger and content, which render where the menu sits. The content
// is in its viewport when the menu has one.
function menuBody(
  h: H,
  menu: MenuParts,
  trigger: View.Input<Msg, unknown>,
  items: View.Children<Msg>
) {
  const content = menu
    .content(h.div)
    .class(classes.popup)
    .children(...items)
  return contents(h).children(
    trigger,
    menu.present("content")
      ? menu.present("viewport")
        ? menu.viewport(h.div).children(content)
        : content
      : null
  )
}

// An item, with its shortcut's hint, which the other adapters' items render
// by themselves.
function item(
  h: H,
  menu: MenuParts,
  entry: { value: string; label: string; shortcut?: string; disabled?: boolean }
) {
  return menu
    .item(h.div.key(entry.value), {
      value: entry.value,
      shortcut: entry.shortcut,
      disabled: entry.disabled,
    })
    .class(classes.menuItem)
    .children(
      entry.label,
      entry.shortcut
        ? menu
            .shortcut(h.span)
            .children(formatShortcut(entry.shortcut, menu.state.apple))
        : null
    )
}

// A data menu's items as parts, the same way at every level.
function entries(h: H, menu: MenuParts, items: MenuData): View.Children<Msg> {
  return items.map((entry, index) => {
    const one: MenuDataItem =
      typeof entry === "string" ? { value: entry, label: entry } : entry
    switch (one.type) {
      case undefined:
      case "item":
        return item(h, menu, one)
      case "separator":
        return menu
          .separator(h.div.key(`separator-${index}`))
          .class(classes.separator)
      case "group": {
        const groupId = `group-${index}`
        return menu
          .group(h.div.key(groupId), { id: groupId })
          .children(...entries(h, menu, one.items))
      }
      case "checkbox":
        return menu
          .checkboxItem(h.div.key(one.value), { value: one.value })
          .class(classes.menuItem)
          .children(one.label)
      case "radio-group":
        return menu
          .radioGroup(h.div.key(one.name), {
            id: one.name,
            name: one.name,
            defaultValue: one.defaultValue,
          })
          .children(
            ...one.items.map((radio) =>
              menu
                .radioItem(h.div.key(radio.value), {
                  value: radio.value,
                  group: one.name,
                })
                .class(classes.menuItem)
                .children(radio.label)
            )
          )
      case "submenu":
        return Menu(h, {
          key: `submenu-${index}`,
          props: { parent: menu.api },
          view: (sub) =>
            menuBody(
              h,
              sub,
              sub.trigger(h.div).class(classes.menuItem).children(one.label),
              entries(h, sub, one.items)
            ),
        })
      default:
        return null
    }
  })
}

// Each menu joins the menubar through its `menubar` option, which the other
// adapters pass through context. A submenu is no item of the menubar.
function menubarVariant(variant: Variant, env: Env) {
  const controller = variant.controller ? createMenubarController() : undefined
  if (controller) {
    env.controls([
      ["focus()", () => controller.focus()],
      ["isOpen()", () => controller.isOpen()],
      ["close()", () => controller.close()],
    ])
  }
  const menuProps: MenuOptions = {
    onAction: (value: string) => env.log(`action ${value}`),
    onOpenChange: (open, details) =>
      env.log(`openChange ${open} (${details.reason}, ${details.source})`),
    onCheckedChange: (checked, details) =>
      env.log(`${details.value} ${checked}`),
    onValueChange: (value) => env.log(`profile ${value}`),
  }
  return stateless("MenubarVariant", (h) =>
    Menubar(h, {
      props: { ...variant.options, controller },
      view: (bar) => {
        const props = { ...menuProps, menubar: () => bar.api }
        const trigger = (menu: MenuParts, label: string) =>
          menu.trigger(h.button).class(classes.item).children(label)
        const menusOf: View.Children<Msg> = variant.data
          ? [file, edit, view, profiles].map((entry, index) =>
              Menu(h, {
                key: entry.trigger,
                props: { ...props, items: data[index] },
                view: (menu) =>
                  menuBody(
                    h,
                    menu,
                    trigger(menu, entry.trigger),
                    entries(h, menu, data[index])
                  ),
              })
            )
          : [
              Menu(h, {
                key: file.trigger,
                props,
                view: (menu) =>
                  menuBody(h, menu, trigger(menu, file.trigger), [
                    ...file.items.map((entry) => item(h, menu, entry)),
                    Menu(h, {
                      key: "share",
                      props: { parent: menu.api },
                      view: (sub) =>
                        menuBody(
                          h,
                          sub,
                          sub
                            .trigger(h.div)
                            .class(classes.menuItem)
                            .children("Share"),
                          file.share.map((label) =>
                            item(h, sub, { value: label, label })
                          )
                        ),
                    }),
                  ]),
              }),
              Menu(h, {
                key: edit.trigger,
                props,
                view: (menu) =>
                  menuBody(
                    h,
                    menu,
                    trigger(menu, edit.trigger),
                    edit.items.map((entry) =>
                      item(h, menu, { value: entry.value, label: entry.label })
                    )
                  ),
              }),
              Menu(h, {
                key: view.trigger,
                props,
                view: (menu) =>
                  menuBody(
                    h,
                    menu,
                    trigger(menu, view.trigger),
                    view.checkboxes.map((entry) =>
                      menu
                        .checkboxItem(h.div.key(entry.value), {
                          value: entry.value,
                        })
                        .class(classes.menuItem)
                        .children(entry.label)
                    )
                  ),
              }),
              Menu(h, {
                key: profiles.trigger,
                props,
                view: (menu) => {
                  // The group takes a name made for it, as the other
                  // adapters make one for a group without its own.
                  const name = h.id("menu-radio-group", "profiles")
                  return menuBody(h, menu, trigger(menu, profiles.trigger), [
                    menu
                      .radioGroup(h.div.key("profiles"), {
                        id: name,
                        name,
                        defaultValue: "Benoit",
                      })
                      .children(
                        ...profiles.radios.map((label) =>
                          menu
                            .radioItem(h.div.key(label), {
                              value: label,
                              group: name,
                            })
                            .class(classes.menuItem)
                            .children(label)
                        )
                      ),
                    menu
                      .separator(h.div.key("separator"))
                      .class(classes.separator),
                    item(h, menu, { value: "manage", label: "Manage…" }),
                  ])
                },
              }),
            ]
        return bar
          .root(h.div)
          .class(classes.bar)
          .attr("aria-label", variant.title)
          .children(...menusOf)
      },
    })
  )
}

// One card's toolbar or menubar. Each card mounts its own root, as the other
// frameworks' do, so the variant and its log are closed over.
function fixture(variant: Variant, env: Env) {
  return variant.section === "Toolbar"
    ? toolbarVariant(variant, env)
    : menubarVariant(variant, env)
}

function mount(root: HTMLElement) {
  // The shell lists the frameworks it links to, and Effect isn't one of them.
  kitchenSink(root, "effect" as never, (slot, variant, env) => {
    void mountEffect(fixture(variant, env), slot)
  })
  document.title = "Kitchen sink · Effect"
}

export { fixture, mount }
