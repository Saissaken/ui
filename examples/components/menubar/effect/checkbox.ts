import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Menu, menuCheckable } from "@ui-sdk/effect/menu"
import { Menubar } from "@ui-sdk/effect/menubar"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const MenuWithChecks = Menu.with(menuCheckable)

const check = <M>(h: Html.H<M>) =>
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
    .children(h.path.attr("d", "M20 6 9 17l-5-5"))

const Message = UiSchema.TaggedEnum({
  ChangedStatusBar: { checked: Schema.Boolean },
})

type Box = {
  value: string
  label: string
  checked?: boolean
  defaultChecked?: boolean
}

const Example = Html.component({
  name: "Example",
  model: Schema.Boolean,
  message: Message,
}).make({
  init: () => true,
  update: ($, message) =>
    Message.match(message, {
      ChangedStatusBar: ({ checked }) => $.set(checked),
    }),
  view: (h, statusBar) =>
    h.div.attr("data-slot", "stack").children(
      Menubar(h, {
        view: (bar) => {
          const menus = [
            {
              trigger: "View",
              boxes: [
                {
                  value: "status-bar",
                  label: "Status Bar",
                  checked: statusBar,
                },
                {
                  value: "activity-bar",
                  label: "Activity Bar",
                  defaultChecked: true,
                },
              ] as Box[],
            },
            {
              trigger: "Format",
              boxes: [
                { value: "strikethrough", label: "Strikethrough" },
                { value: "code", label: "Code" },
              ] as Box[],
            },
          ]
          return bar.root(h.div).children(
            ...menus.map((entry) =>
              MenuWithChecks(h, {
                key: entry.trigger,
                props: { menubar: () => bar.api },
                onEmit: (event) =>
                  event._tag === "CheckedChange" &&
                  event.args[1].value === "status-bar"
                    ? Message.ChangedStatusBar({ checked: event.args[0] })
                    : undefined,
                view: (menu) =>
                  contents(h).children(
                    menu.trigger(h.button).children(entry.trigger),
                    menu.present("content")
                      ? menu.content(h.div).children(
                          ...entry.boxes.map((box) => {
                            const indicator = {
                              id: `indicator-${box.value}`,
                              item: "checkbox-item" as const,
                              itemKey: box.value,
                            }
                            return menu
                              .checkboxItem(h.div.key(box.value), {
                                value: box.value,
                                checked: box.checked,
                                defaultChecked: box.defaultChecked,
                              })
                              .children(
                                menu.present("item-indicator", indicator)
                                  ? menu
                                      .itemIndicator(h.span, indicator)
                                      .children(check(h))
                                  : null,
                                box.label
                              )
                          })
                        )
                      : null
                  ),
              })
            )
          )
        },
      }),
      h.output
        .attr("data-slot", "output")
        .children(`Status bar ${statusBar ? "shown" : "hidden"}`)
    ),
})

export { Example }
