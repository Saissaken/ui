import { Component, Mount, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Carousel } from "@ui-sdk/effect/carousel"
import { Effect, Schema } from "effect"

const photos = [
  { name: "Dunes" },
  { name: "Forest" },
  { name: "Glacier" },
  { name: "Canyon" },
  { name: "Meadow" },
  { name: "Harbor" },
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

const FocusIf = Mount.make(
  "FocusIf",
  { args: { focus: Schema.Boolean } },
  (node: HTMLElement, { focus }) =>
    Effect.sync(() => {
      if (focus) {
        node.focus()
      }
      return Component.noop
    })
)

const nextFocused = () =>
  typeof document !== "undefined" &&
  document.activeElement?.getAttribute("data-slot") === "carousel-next"

const Message = UiSchema.TaggedEnum({
  Paged: { fromNext: Schema.Boolean },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Boolean,
  message: Message,
}).make({
  init: () => false,
  update: ($, message) =>
    Message.match(message, {
      Paged: ({ fromNext }) => $.set(fromNext),
    }),
  view: (h, fromNext) =>
    Carousel(h, {
      onEmit: (event) =>
        event._tag === "PageChange"
          ? Message.Paged({ fromNext: nextFocused() })
          : undefined,
      view: (carousel) =>
        carousel
          .root(h.div)
          .attr("aria-label", "Photos")
          .children(
            carousel.viewport(h.div).children(
              carousel.content(h.div).children(
                ...photos.map((photo, index) => {
                  const item = { id: h.id("slide", index) }
                  const state = carousel.stateOf("item", item)
                  return carousel
                    .item(h.div.key(photo.name), item)
                    .children(
                      h.div
                        .attr("data-slot", "tile")
                        .children(
                          photo.name,
                          h.span
                            .attr("data-slot", "hint")
                            .children(
                              `${state.index + 1} / ${photos.length}${state.active ? " · showing" : ""}`
                            )
                        )
                    )
                })
              )
            ),
            h.div.attr("data-slot", "row").children(
              carousel
                .previous(h.button)
                .children(icon(h, "m15 18-6-6 6-6"), "Previous"),
              carousel.stateOf("next").disabled
                ? h.a
                    .attr("href", "https://example.com/gallery")
                    .onMount(FocusIf({ focus: fromNext }))
                    .children("See all photos")
                : carousel
                    .next(h.button)
                    .children("Next", icon(h, "m9 18 6-6-6-6"))
            )
          ),
    }),
})

export { Example }
