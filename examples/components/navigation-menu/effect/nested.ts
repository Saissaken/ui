import { Html } from "@effect/ui/html"
import { NavigationMenu } from "@ui-sdk/effect/navigation-menu"
import { Schema } from "effect"

const gettingStarted = [
  {
    title: "Introduction",
    href: "#",
    description: "Unstyled components with one core for every framework.",
  },
  {
    title: "Installation",
    href: "#",
    description:
      "Add the package for your framework and render your first part.",
  },
  {
    title: "Styling",
    href: "#",
    description: "Style parts with data attributes, CSS variables and any CSS.",
  },
]

const groups = [
  {
    value: "overlays",
    label: "Overlays",
    links: [
      { title: "Dialog", href: "#" },
      { title: "Popover", href: "#" },
      { title: "Tooltip", href: "#" },
    ],
  },
  {
    value: "forms",
    label: "Forms",
    links: [
      { title: "Input", href: "#" },
      { title: "Select", href: "#" },
      { title: "Checkbox", href: "#" },
    ],
  },
]

const icon = <M>(h: Html.H<M>, d: string) =>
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
    .children(h.path.attr("d", d))

const sections = [
  { value: "guides", label: "Guides" },
  { value: "components", label: "Components" },
]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    NavigationMenu(h, {
      view: (menu) => {
        const inViewport = (value: string) =>
          menu.api.internal.inViewport(value)
        const guides = () =>
          h.ul.children(
            ...gettingStarted.map((link) =>
              h.li
                .key(link.title)
                .children(
                  menu
                    .link(h.a, { id: link.title })
                    .attr("href", link.href)
                    .children(
                      h.span.children(link.title),
                      h.span
                        .attr("data-slot", "hint")
                        .children(link.description)
                    )
                )
            )
          )
        const nested = () =>
          NavigationMenu(h, {
            key: "groups",
            props: {
              orientation: "vertical",
              parent: { api: menu.api, item: "components" },
            },
            view: (sub) =>
              sub.root(h.div).children(
                sub.list(h.ul).children(
                  ...groups.map((group) =>
                    sub
                      .item(h.li.key(group.value), { value: group.value })
                      .children(
                        sub
                          .trigger(h.button, { value: group.value })
                          .children(group.label, icon(h, "m9 18 6-6-6-6")),
                        sub.present("content", { value: group.value })
                          ? sub
                              .content(h.div, {
                                value: group.value,
                                sideOffset: 9,
                                alignOffset: -5,
                              })
                              .children(
                                h.ul.children(
                                  ...group.links.map((link) =>
                                    h.li
                                      .key(link.title)
                                      .children(
                                        sub
                                          .link(h.a, { id: link.title })
                                          .attr("href", link.href)
                                          .children(link.title)
                                      )
                                  )
                                )
                              )
                          : null
                      )
                  )
                )
              ),
          })
        const panel = (value: string) =>
          menu.present("content", { value })
            ? menu
                .content(h.div.key(value), { value })
                .children(value === "guides" ? guides() : nested())
            : null
        return menu
          .root(h.nav)
          .attr("aria-label", "Main")
          .children(
            menu
              .list(h.ul)
              .children(
                ...sections.map((section) =>
                  menu
                    .item(h.li.key(section.value), { value: section.value })
                    .children(
                      menu
                        .trigger(h.button, { value: section.value })
                        .children(section.label, icon(h, "m6 9 6 6 6-6")),
                      inViewport(section.value) ? null : panel(section.value)
                    )
                )
              ),
            menu
              .viewport(h.div, { sideOffset: 8 })
              .children(
                ...sections.map((section) =>
                  inViewport(section.value) ? panel(section.value) : null
                )
              )
          )
      },
    }),
})

export { Example }
