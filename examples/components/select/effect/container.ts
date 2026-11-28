import { Mount, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import { Select } from "@ui-sdk/effect/select"
import { Effect, Schema } from "effect"

const fonts = [
  { value: "inter", label: "Inter" },
  { value: "geist", label: "Geist" },
  { value: "source-serif", label: "Source Serif" },
  { value: "geist-mono", label: "Geist Mono" },
]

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

let card: HTMLElement | undefined

const Capture = Mount.make("Capture", {}, (node: HTMLElement) =>
  Effect.sync(() => {
    card = node
  })
)

const Message = UiSchema.TaggedEnum({ Mounted: {} })

const Example = Html.component({
  name: "Example",
  model: Schema.Boolean,
  message: Message,
}).make({
  init: () => false,
  update: ($, message) =>
    Message.match(message, { Mounted: () => $.set(true) }),
  view: (h, mounted) =>
    h.div.attr("data-slot", "stack").children(
      Field(h, {
        view: (field) =>
          field.root(h.div).children(
            field.label(h.label).children("Font"),
            Select(h, {
              props: {
                items: fonts,
                container: mounted ? card : undefined,
                defaultValue: "inter",
              },
              view: (select) => {
                const value = select.stateOf("value")
                const option = (entry: {
                  value: string
                  label: string
                  disabled?: boolean
                }) => {
                  const indicator = { item: entry.value }
                  return select
                    .item(h.div.key(entry.value), { value: entry.value })
                    .children(
                      entry.label,
                      select.present("item-indicator", indicator)
                        ? select
                            .itemIndicator(h.span, indicator)
                            .children(check(h))
                        : null
                    )
                }

                return contents(h).children(
                  select
                    .trigger(field.control(h.button), { named: true })
                    .children(
                      select
                        .value(h.span)
                        .children(value.placeholder ? null : value.label),
                      chevron(h)
                    ),
                  select.present("content")
                    ? select.content(h.div).children(...fonts.map(option))
                    : null
                )
              },
            })
          ),
      }),
      h.div
        .attr("data-slot", "card")
        .onMount(Capture().pipe(Mount.map(() => Message.Mounted())))
    ),
})

export { Example }
