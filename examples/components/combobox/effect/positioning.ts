import { Component, Mount, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Checkbox } from "@ui-sdk/effect/checkbox"
import { Combobox } from "@ui-sdk/effect/combobox"
import { contents } from "@ui-sdk/effect/primitive"
import { Select } from "@ui-sdk/effect/select"
import { Effect, Schema } from "effect"

const frameworks = [
  { value: "next", label: "Next.js" },
  { value: "sveltekit", label: "SvelteKit" },
  { value: "nuxt", label: "Nuxt" },
  { value: "remix", label: "Remix" },
  { value: "astro", label: "Astro" },
  { value: "solidstart", label: "SolidStart" },
  { value: "qwik", label: "Qwik City" },
]

const sides = [
  { value: "top", label: "Top" },
  { value: "right", label: "Right" },
  { value: "bottom", label: "Bottom" },
  { value: "left", label: "Left" },
]

const aligns = [
  { value: "start", label: "Start" },
  { value: "center", label: "Center" },
  { value: "end", label: "End" },
]

const Side = Schema.Literals(["top", "right", "bottom", "left"])
const Align = Schema.Literals(["start", "center", "end"])

const svg = <M>(h: Html.H<M>) =>
  h.svg.attrs({
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
  })

const chevron = <M>(h: Html.H<M>) =>
  svg(h).children(h.path.attr("d", "m6 9 6 6 6-6"))

const check = <M>(h: Html.H<M>) =>
  svg(h).children(h.path.attr("d", "M20 6 9 17l-5-5"))

let box: HTMLElement | null = null

const Capture = Mount.make("Capture", {}, (node: HTMLElement) =>
  Effect.sync(() => {
    box = node
    return Component.noop
  })
)

const Message = UiSchema.TaggedEnum({
  ChangedSide: { side: Side },
  ChangedAlign: { align: Align },
  ChangedAnchored: { anchored: Schema.Boolean },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Struct({ side: Side, align: Align, anchored: Schema.Boolean }),
  message: Message,
}).make({
  init: () => ({
    side: "bottom" as const,
    align: "start" as const,
    anchored: false,
  }),
  update: ($, message) =>
    Message.match(message, {
      ChangedSide: ({ side }) => $.evolve({ side: () => side }),
      ChangedAlign: ({ align }) => $.evolve({ align: () => align }),
      ChangedAnchored: ({ anchored }) => $.evolve({ anchored: () => anchored }),
    }),
  view: (h, model) => {
    const placement = {
      side: model.side,
      align: model.align,
      sideOffset: 10,
      alignOffset: 0,
      collisionPadding: 16,
      anchor: model.anchored ? box : null,
    }
    return h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        Select(h, {
          key: "side",
          props: { items: sides, value: model.side },
          onEmit: (event) =>
            event._tag === "ValueChange" && event.args[0]
              ? Message.ChangedSide({
                  side: event.args[0] as typeof Side.Type,
                })
              : undefined,
          view: (select) => {
            const option = (entry: { value: string; label: string }) => {
              const indicator = { item: entry.value }
              return select
                .item(h.div.key(entry.value), { value: entry.value })
                .children(
                  entry.label,
                  select.present("item-indicator", indicator)
                    ? select.itemIndicator(h.span, indicator).children(check(h))
                    : null
                )
            }
            return contents(h).children(
              select.label(h.div).children("Side"),
              select
                .trigger(h.button)
                .children(
                  select.value(h.span).children(select.stateOf("value").label),
                  chevron(h)
                ),
              select.present("content")
                ? select
                    .content(h.div)
                    .children(...sides.map((side) => option(side)))
                : null
            )
          },
        }),
        Select(h, {
          key: "align",
          props: { items: aligns, value: model.align },
          onEmit: (event) =>
            event._tag === "ValueChange" && event.args[0]
              ? Message.ChangedAlign({
                  align: event.args[0] as typeof Align.Type,
                })
              : undefined,
          view: (select) => {
            const option = (entry: { value: string; label: string }) => {
              const indicator = { item: entry.value }
              return select
                .item(h.div.key(entry.value), { value: entry.value })
                .children(
                  entry.label,
                  select.present("item-indicator", indicator)
                    ? select.itemIndicator(h.span, indicator).children(check(h))
                    : null
                )
            }
            return contents(h).children(
              select.label(h.div).children("Align"),
              select
                .trigger(h.button)
                .children(
                  select.value(h.span).children(select.stateOf("value").label),
                  chevron(h)
                ),
              select.present("content")
                ? select
                    .content(h.div)
                    .children(...aligns.map((align) => option(align)))
                : null
            )
          },
        }),
        h.label.attr("data-slot", "label").children(
          Checkbox(h, {
            props: { checked: model.anchored },
            onEmit: (event) =>
              event._tag === "CheckedChange"
                ? Message.ChangedAnchored({ anchored: event.args[0] === true })
                : undefined,
            view: (checkbox) =>
              checkbox
                .root(h.button)
                .children(checkbox.indicator(h.span).children(check(h))),
          }),
          "Anchor to the box"
        )
      ),
      h.div
        .attr("data-slot", "card")
        .onMount(Capture())
        .children(
          Combobox(h, {
            key: "framework",
            view: (combobox) =>
              contents(h).children(
                combobox.input(h.input).attrs({
                  "aria-label": "Framework",
                  placeholder: "Framework",
                }),
                combobox.present("content", placement)
                  ? combobox.content(h.div, placement).children(
                      combobox.present("empty")
                        ? combobox
                            .empty(h.div)
                            .children(
                              combobox.stateOf("empty").empty
                                ? "No frameworks found."
                                : null
                            )
                        : null,
                      combobox.list(h.div).children(
                        ...frameworks.map((framework) => {
                          const indicator = { item: framework.value }
                          return combobox
                            .item(h.div.key(framework.value), {
                              value: framework.value,
                              label: framework.label,
                            })
                            .children(
                              framework.label,
                              combobox.present("item-indicator", indicator)
                                ? combobox
                                    .itemIndicator(h.span, indicator)
                                    .children(check(h))
                                : null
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
})

export { Example }
