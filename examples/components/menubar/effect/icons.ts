import { Html } from "@effect/ui/html"
import { Menu, menuItemIcons } from "@ui-sdk/effect/menu"
import { Menubar } from "@ui-sdk/effect/menubar"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const MenuWithIcons = Menu.with(menuItemIcons)

type Shape =
  | { kind: "path"; d: string }
  | { kind: "circle"; cx: string; cy: string; r: string }

const path = (d: string): Shape => ({ kind: "path", d })
const circle = (cx: string, cy: string, r: string): Shape => ({
  kind: "circle",
  cx,
  cy,
  r,
})

const icon = <M>(h: Html.H<M>, shapes: ReadonlyArray<Shape>) =>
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
    .children(
      ...shapes.map((shape) =>
        shape.kind === "path"
          ? h.path.attr("d", shape.d)
          : h.circle.attrs({ cx: shape.cx, cy: shape.cy, r: shape.r })
      )
    )

type Entry = {
  value: string
  label: string
  shapes: ReadonlyArray<Shape>
  mirror?: boolean
  destructive?: boolean
}

const menus: Array<{ trigger: string; items: Array<Entry | null> }> = [
  {
    trigger: "File",
    items: [
      {
        value: "new-file",
        label: "New File",
        shapes: [
          path(
            "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"
          ),
          path("M14 2v5a1 1 0 0 0 1 1h5"),
        ],
      },
      {
        value: "open-folder",
        label: "Open Folder",
        shapes: [
          path(
            "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"
          ),
        ],
      },
      {
        value: "save",
        label: "Save",
        shapes: [
          path(
            "M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"
          ),
          path("M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7"),
          path("M7 3v4a1 1 0 0 0 1 1h7"),
        ],
      },
    ],
  },
  {
    trigger: "Edit",
    items: [
      {
        value: "undo",
        label: "Undo",
        mirror: true,
        shapes: [
          path("M3 7v6h6"),
          path("M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"),
        ],
      },
      {
        value: "redo",
        label: "Redo",
        mirror: true,
        shapes: [
          path("M21 7v6h-6"),
          path("M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7"),
        ],
      },
    ],
  },
  {
    trigger: "More",
    items: [
      {
        value: "settings",
        label: "Settings",
        shapes: [
          path(
            "M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"
          ),
          circle("12", "12", "3"),
        ],
      },
      {
        value: "help",
        label: "Help",
        shapes: [
          circle("12", "12", "10"),
          path("M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"),
          path("M12 17h.01"),
        ],
      },
      null,
      {
        value: "delete",
        label: "Delete",
        destructive: true,
        shapes: [
          path("M10 11v6"),
          path("M14 11v6"),
          path("M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"),
          path("M3 6h18"),
          path("M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"),
        ],
      },
    ],
  },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Menubar(h, {
      view: (bar) =>
        bar.root(h.div).children(
          ...menus.map((entry) =>
            MenuWithIcons(h, {
              key: entry.trigger,
              props: { menubar: () => bar.api },
              view: (menu) =>
                contents(h).children(
                  menu.trigger(h.button).children(entry.trigger),
                  menu.present("content")
                    ? menu.content(h.div).children(
                        ...entry.items.map((item, index) =>
                          item === null
                            ? menu.separator(h.div.key(`separator-${index}`))
                            : menu
                                .item(h.div.key(item.value), {
                                  value: item.value,
                                  destructive: item.destructive,
                                })
                                .children(
                                  menu
                                    .itemIcon(h.span, {
                                      id: `${item.value}-icon`,
                                      item: item.value,
                                      mirror: item.mirror,
                                    })
                                    .children(icon(h, item.shapes)),
                                  item.label
                                )
                        )
                      )
                    : null
                ),
            })
          )
        ),
    }),
})

export { Example }
