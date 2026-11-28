import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Carousel } from "@ui-sdk/effect/carousel"
import { contents } from "@ui-sdk/effect/primitive"
import { Select } from "@ui-sdk/effect/select"
import { Schema } from "effect"

const photos = [
  { name: "Dunes" },
  { name: "Forest" },
  { name: "Glacier" },
  { name: "Canyon" },
  { name: "Meadow" },
  { name: "Harbor" },
]
const alignments = [
  { value: "start", label: "Start" },
  { value: "center", label: "Center" },
  { value: "end", label: "End" },
] as const

const Align = Schema.Literals(["start", "center", "end"])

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

const Message = UiSchema.TaggedEnum({
  Aligned: { align: Align },
})

const isAlign = (value: unknown) =>
  alignments.find((option) => option.value === value)?.value

const Example = Html.component({
  name: "Example",
  model: Align,
  message: Message,
}).make({
  init: () => "center" as const,
  update: ($, message) =>
    Message.match(message, {
      Aligned: ({ align }) => $.set(align),
    }),
  view: (h, align) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        Select(h, {
          key: "align",
          props: { items: [...alignments], value: align },
          onEmit: (event) => {
            const next =
              event._tag === "ValueChange" ? isAlign(event.args[0]) : undefined
            return next ? Message.Aligned({ align: next }) : undefined
          },
          view: (select) => {
            const shown = select.stateOf("value")
            return contents(h).children(
              select.label(h.div).children("Align"),
              select
                .trigger(h.button)
                .children(
                  select
                    .value(h.span)
                    .children(shown.placeholder ? null : shown.label),
                  icon(h, "m6 9 6 6 6-6")
                ),
              select.present("content")
                ? select.content(h.div).children(
                    ...alignments.map((option) => {
                      const indicator = { item: option.value }
                      return select
                        .item(h.div.key(option.value), { value: option.value })
                        .children(
                          option.label,
                          select.present("item-indicator", indicator)
                            ? select
                                .itemIndicator(h.span, indicator)
                                .children(icon(h, "M20 6 9 17l-5-5"))
                            : null
                        )
                    })
                  )
                : null
            )
          },
        })
      ),
      Carousel(h, {
        key: "photos",
        props: { align, defaultPage: 2 },
        view: (carousel) =>
          carousel
            .root(h.div)
            .attr("aria-label", "Photos")
            .children(
              h.div.attr("data-slot", "row").children(
                carousel
                  .previous(h.button)
                  .attr("aria-label", "Previous slide")
                  .children(icon(h, "m15 18-6-6 6-6")),
                carousel.viewport(h.div).children(
                  carousel.content(h.div).children(
                    ...photos.map((photo, index) =>
                      carousel
                        .item(h.div.key(photo.name), {
                          id: h.id("slide", index),
                        })
                        .children(
                          h.div.attr("data-slot", "tile").children(photo.name)
                        )
                    )
                  )
                ),
                carousel
                  .next(h.button)
                  .attr("aria-label", "Next slide")
                  .children(icon(h, "m9 18 6-6-6-6"))
              )
            ),
      })
    ),
})

export { Example }
