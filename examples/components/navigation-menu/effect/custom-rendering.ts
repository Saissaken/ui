import { Html } from "@effect/ui/html"
import { NavigationMenu } from "@ui-sdk/effect/navigation-menu"
import { Schema } from "effect"

const sections = [
  {
    value: "guides",
    label: "Guides",
    links: [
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
        description:
          "Style parts with data attributes, CSS variables and any CSS.",
      },
    ],
  },
  {
    value: "components",
    label: "Components",
    links: [
      {
        title: "Alert Dialog",
        href: "#",
        description:
          "Asks for a decision before anything else on the page can be used.",
      },
      {
        title: "Hover Card",
        href: "#",
        description:
          "A preview of what a link points to, for people who pause on it.",
      },
      {
        title: "Progress",
        href: "#",
        description: "Shows how far along a task is, like an upload.",
      },
      {
        title: "Scroll Area",
        href: "#",
        description: "Scrolls its content with scrollbars you can style.",
      },
    ],
  },
]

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

const Minus = <M>(h: Html.H<M>) =>
  icon(h).children(h.path.attr("d", "M5 12h14"))

const Plus = <M>(h: Html.H<M>) =>
  icon(h).children(h.path.attr("d", "M5 12h14"), h.path.attr("d", "M12 5v14"))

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
        const panel = (value: string) => {
          if (!menu.present("content", { value })) {
            return null
          }
          const section = sections.find((entry) => entry.value === value)
          if (!section) {
            return menu
              .content(h.div.key(value), { value })
              .children("Plans for teams.")
          }
          const motion = menu.stateOf("content", { value }).motion
          return menu
            .content(h.section.key(value), { value })
            .attr("aria-label", section.label)
            .children(
              h.p
                .attr("data-slot", "hint")
                .children(motion ? `Moved in ${motion}` : "Opened"),
              h.ul.children(
                ...section.links.map((link, index) => {
                  const props = { id: link.title, current: index === 0 }
                  return h.li.key(link.title).children(
                    menu
                      .link(h.a, props)
                      .attr("href", link.href)
                      .children(
                        h.span.children(link.title),
                        menu.stateOf("link", props).current
                          ? h.span
                              .attrs({
                                "data-slot": "hint",
                                "data-show": "current",
                              })
                              .children("You're here")
                          : null
                      )
                  )
                })
              )
            )
        }
        const pricing = { value: "pricing", disabled: true }
        return menu
          .root(h.nav)
          .attr("aria-label", "Main")
          .children(
            menu.list(h.ul).children(
              ...sections.map((section) =>
                menu
                  .item(h.li.key(section.value), { value: section.value })
                  .children(
                    menu
                      .trigger(h.button, { value: section.value })
                      .children(
                        section.label,
                        menu.stateOf("trigger", { value: section.value }).open
                          ? Minus(h)
                          : Plus(h)
                      ),
                    inViewport(section.value) ? null : panel(section.value)
                  )
              ),
              menu
                .item(h.li.key(pricing.value), { value: pricing.value })
                .children(
                  menu.trigger(h.button, pricing).children(
                    "Pricing",
                    menu.stateOf("trigger", pricing).disabled
                      ? h.span
                          .attrs({
                            "data-slot": "badge",
                            "data-show": "disabled",
                          })
                          .children("Soon")
                      : null
                  ),
                  inViewport(pricing.value) ? null : panel(pricing.value)
                )
            ),
            menu
              .viewport(h.div, { sideOffset: 8 })
              .children(
                ...[
                  ...sections.map((section) => section.value),
                  pricing.value,
                ].map((value) => (inViewport(value) ? panel(value) : null))
              )
          )
      },
    }),
})

export { Example }
