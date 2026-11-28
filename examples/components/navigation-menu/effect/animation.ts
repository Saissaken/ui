import { Html } from "@effect/ui/html"
import { NavigationMenu } from "@ui-sdk/effect/navigation-menu"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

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

const sections = [
  { value: "guides", label: "Guides", grid: false, links: gettingStarted },
  { value: "components", label: "Components", grid: true, links: components },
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
    .children(h.path.attr("d", "m6 9 6 6 6-6"))

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Log,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) => $.emit(message),
  view: (h) =>
    NavigationMenu(h, {
      onEmit: (event) =>
        event._tag === "ValueChange"
          ? log(event.args[0] ? `Showing ${event.args[0]}` : "Closing")
          : event._tag === "OpenChangeComplete"
            ? log(event.args[0] ? "Finished opening" : "Finished closing")
            : undefined,
      view: (menu) => {
        const inViewport = (value: string) =>
          menu.api.internal.inViewport(value)
        const panel = (section: (typeof sections)[number]) =>
          menu.present("content", { value: section.value })
            ? menu
                .content(h.div.key(section.value), { value: section.value })
                .children(
                  h.ul
                    .attr("data-slot", section.grid ? "grid" : undefined)
                    .children(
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
                      inViewport(section.value) ? null : panel(section)
                    )
                )
              ),
            menu
              .viewport(h.div, { sideOffset: 8 })
              .attr("data-variant", "slide")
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
