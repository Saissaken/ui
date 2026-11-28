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

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    NavigationMenu(h, {
      props: { orientation: "vertical" },
      view: (menu) => {
        const inViewport = (value: string) =>
          menu.api.internal.inViewport(value)
        const panel = (section: (typeof sections)[number]) =>
          menu.present("content", { value: section.value })
            ? menu
                .content(h.div.key(section.value), { value: section.value })
                .children(
                  h.ul.children(
                    ...section.links.map((link) =>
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
                )
            : null
        return menu
          .root(h.nav)
          .attr("aria-label", "Sidebar")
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
                        .children(section.label, chevron(h)),
                      inViewport(section.value) ? null : panel(section)
                    )
                ),
                menu
                  .item(h.li.key("docs"))
                  .children(
                    menu
                      .link(h.a, { id: "docs" })
                      .attr("href", "#")
                      .children("Docs")
                  )
              ),
            menu
              .viewport(h.div, { sideOffset: 8 })
              .children(
                ...sections.map((section) =>
                  inViewport(section.value) ? panel(section) : null
                )
              )
          )
      },
    }),
})

export { Example }
