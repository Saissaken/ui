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

const components = [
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
  {
    title: "Tabs",
    href: "#",
    description:
      "Shows one panel of content at a time, picked from a list of tabs.",
  },
  {
    title: "Tooltip",
    href: "#",
    description:
      "A short label for a control, shown on hover or keyboard focus.",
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

const CircleQuestionMark = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.circle.attrs({ cx: "12", cy: "12", r: "10" }),
    h.path.attr("d", "M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"),
    h.path.attr("d", "M12 17h.01")
  )

const Circle = <M>(h: Html.H<M>) =>
  icon(h).children(h.circle.attrs({ cx: "12", cy: "12", r: "10" }))

const CircleCheck = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.circle.attrs({ cx: "12", cy: "12", r: "10" }),
    h.path.attr("d", "m16 9-5.5 5.5L8 12")
  )

const ArrowRight = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr("d", "M5 12h14"),
    h.path.attr("d", "m12 5 7 7-7 7")
  )

const chevron = <M>(h: Html.H<M>) =>
  icon(h).children(h.path.attr("d", "m6 9 6 6 6-6"))

const statuses = [
  { title: "Backlog", href: "#", icon: CircleQuestionMark, mirror: false },
  { title: "To do", href: "#", icon: Circle, mirror: false },
  { title: "Done", href: "#", icon: CircleCheck, mirror: false },
  { title: "All issues", href: "#", icon: ArrowRight, mirror: true },
]

const sections = [
  { value: "getting-started", label: "Getting started" },
  { value: "components", label: "Components" },
  { value: "with-icon", label: "With Icon" },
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
        const page = (entry: {
          title: string
          href: string
          description: string
        }) =>
          h.li
            .key(entry.title)
            .children(
              menu
                .link(h.a, { id: entry.title })
                .attr("href", entry.href)
                .children(
                  h.span.children(entry.title),
                  h.span.attr("data-slot", "hint").children(entry.description)
                )
            )
        const body = (value: string) =>
          value === "getting-started"
            ? h.ul
                .attr("data-slot", "grid")
                .children(
                  h.li
                    .key("ui-sdk")
                    .children(
                      menu
                        .link(h.a, { id: "ui-sdk" })
                        .attrs({ href: "#", "data-variant": "featured" })
                        .children(
                          h.span.children("ui-sdk"),
                          h.span
                            .attr("data-slot", "hint")
                            .children(
                              "Accessible components for React, Vue, Svelte, Solid and Web Components."
                            )
                        )
                    ),
                  ...gettingStarted.map(page)
                )
            : value === "components"
              ? h.ul.attr("data-slot", "grid").children(...components.map(page))
              : h.ul.children(
                  ...statuses.map((status) =>
                    h.li.key(status.title).children(
                      menu
                        .link(h.a, { id: status.title })
                        .attr("href", status.href)
                        .children(
                          menu
                            .linkIcon(h.span, {
                              id: `${status.title}-icon`,
                              mirror: status.mirror,
                            })
                            .children(status.icon(h)),
                          status.title
                        )
                    )
                  )
                )
        const panel = (value: string) =>
          menu.present("content", { value })
            ? menu.content(h.div.key(value), { value }).children(body(value))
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
                        .children(section.label, chevron(h)),
                      inViewport(section.value) ? null : panel(section.value)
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
                  inViewport(section.value) ? panel(section.value) : null
                )
              )
          )
      },
    }),
})

export { Example }
