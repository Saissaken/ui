import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { NavigationMenu } from "@ui-sdk/effect/navigation-menu"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const gettingStarted = [
  {
    title: "Introduction",
    href: "#introduction",
    description: "Unstyled components with one core for every framework.",
  },
  {
    title: "Installation",
    href: "#installation",
    description:
      "Add the package for your framework and render your first part.",
  },
  {
    title: "Styling",
    href: "#styling",
    description: "Style parts with data attributes, CSS variables and any CSS.",
  },
]

const Message = UiSchema.TaggedEnum({
  Navigated: { href: Schema.String },
})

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
  model: Schema.String,
  message: Message,
  events: Log,
}).make({
  init: () => "#introduction",
  update: ($, message) =>
    Message.match(message, {
      Navigated: ({ href }) => $.set(href).emit(log(`Navigated to ${href}`)),
    }),
  view: (h, route) =>
    NavigationMenu(h, {
      view: (menu) => {
        const value = "guides"
        const inViewport = menu.api.internal.inViewport(value)
        const link = (href: string) =>
          menu
            .link(h.a, { id: href, current: route === href })
            .attr("href", href)
            .on("click", () => Message.Navigated({ href }), {
              preventDefault: true,
            })
        const panel = menu.present("content", { value })
          ? menu
              .content(h.div, { value })
              .children(
                h.ul.children(
                  ...gettingStarted.map((page) =>
                    h.li
                      .key(page.href)
                      .children(
                        link(page.href).children(
                          h.span.children(page.title),
                          h.span
                            .attr("data-slot", "hint")
                            .children(page.description)
                        )
                      )
                  )
                )
              )
          : null
        return menu
          .root(h.nav)
          .attr("aria-label", "Docs")
          .children(
            menu
              .list(h.ul)
              .children(
                menu
                  .item(h.li.key(value), { value })
                  .children(
                    menu
                      .trigger(h.button, { value })
                      .children("Guides", chevron(h)),
                    inViewport ? null : panel
                  ),
                menu
                  .item(h.li.key("components"))
                  .children(link("#components").children("Components"))
              ),
            menu
              .viewport(h.div, { sideOffset: 8 })
              .children(inViewport ? panel : null)
          )
      },
    }),
})

export { Example }
