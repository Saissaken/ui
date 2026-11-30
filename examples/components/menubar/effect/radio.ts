import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Menu, menuCheckable } from "@ui-sdk/effect/menu"
import { Menubar } from "@ui-sdk/effect/menubar"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const MenuWithChecks = Menu.with(menuCheckable)

const profiles = [
  { value: "hollis", label: "Hollis" },
  { value: "ines", label: "Inès" },
  { value: "kofi", label: "Kofi" },
]

const themes = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
]

const Message = UiSchema.TaggedEnum({
  ChangedTheme: { theme: Schema.String },
})

const Example = Html.component({
  name: "Example",
  model: Schema.String,
  message: Message,
}).make({
  init: () => "system",
  update: ($, message) =>
    Message.match(message, { ChangedTheme: ({ theme }) => $.set(theme) }),
  view: (h, theme) =>
    h.div.attr("data-slot", "stack").children(
      Menubar(h, {
        view: (bar) => {
          const menus = [
            {
              trigger: "Profiles",
              name: "profiles",
              options: profiles,
              group: { defaultValue: "ines" },
            },
            {
              trigger: "Theme",
              name: "theme",
              options: themes,
              group: { value: theme },
            },
          ]
          return bar.root(h.div).children(
            ...menus.map((entry) =>
              MenuWithChecks(h, {
                key: entry.name,
                props: { menubar: () => bar.api },
                onEmit: (event) =>
                  event._tag === "ValueChange" &&
                  event.args[1].group === "theme"
                    ? Message.ChangedTheme({ theme: event.args[0] })
                    : undefined,
                view: (menu) =>
                  contents(h).children(
                    menu.trigger(h.button).children(entry.trigger),
                    menu.present("content")
                      ? menu.content(h.div).children(
                          menu
                            .radioGroup(h.div.key(entry.name), {
                              id: entry.name,
                              name: entry.name,
                              ...entry.group,
                            })
                            .children(
                              ...entry.options.map((option) => {
                                const indicator = {
                                  id: `indicator-${option.value}`,
                                  item: "radio-item" as const,
                                  itemKey: option.value,
                                  group: entry.name,
                                }
                                return menu
                                  .radioItem(h.div.key(option.value), {
                                    value: option.value,
                                    group: entry.name,
                                  })
                                  .children(
                                    menu.present("item-indicator", indicator)
                                      ? menu.itemIndicator(h.span, indicator)
                                      : null,
                                    option.label
                                  )
                              })
                            )
                        )
                      : null
                  ),
              })
            )
          )
        },
      }),
      h.output.attr("data-slot", "output").children(`Theme: ${theme}`)
    ),
})

export { Example }
