import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Popover } from "@ui-sdk/effect/popover"
import { contents } from "@ui-sdk/effect/primitive"
import { Select } from "@ui-sdk/effect/select"
import { Schema } from "effect"

const choices = {
  sideOffset: { label: "Side offset", values: ["4", "8", "16", "24"] },
  alignOffset: { label: "Align offset", values: ["-16", "0", "16"] },
  collisionPadding: { label: "Collision padding", values: ["8", "24", "48"] },
}
type Name = keyof typeof choices

const Offsets = Schema.Struct({
  sideOffset: Schema.String,
  alignOffset: Schema.String,
  collisionPadding: Schema.String,
})

const Message = UiSchema.TaggedEnum({
  Chose: {
    name: Schema.Literals(["sideOffset", "alignOffset", "collisionPadding"]),
    value: Schema.String,
  },
})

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

function choice<M>(
  h: Html.H<M>,
  label: string,
  values: ReadonlyArray<string>,
  value: string,
  choose: (value: string) => M
) {
  return Select(h, {
    key: label,
    props: { items: [...values], value },
    onEmit: (event) =>
      event._tag === "ValueChange" && typeof event.args[0] === "string"
        ? choose(event.args[0])
        : undefined,
    view: (select) => {
      const shown = select.stateOf("value")
      return contents(h).children(
        select.label(h.div).children(label),
        select
          .trigger(h.button)
          .children(
            select
              .value(h.span)
              .children(shown.placeholder ? null : shown.label),
            icon(h).children(h.path.attr("d", "m6 9 6 6 6-6"))
          ),
        select.present("content")
          ? select.content(h.div).children(
              ...values.map((option) => {
                const key = select.api.internal.keyOf(option)
                const indicator = { item: key }
                return select
                  .item(h.div.key(key), { value: option })
                  .children(
                    `${option}px`,
                    select.present("item-indicator", indicator)
                      ? select
                          .itemIndicator(h.span, indicator)
                          .children(
                            icon(h).children(
                              h.path.attr("d", "M20 6 9 17l-5-5")
                            )
                          )
                      : null
                  )
              })
            )
          : null,
        select.formInput(h.textarea)
      )
    },
  })
}

const Example = Html.component({
  name: "Example",
  model: Offsets,
  message: Message,
}).make({
  init: () => ({ sideOffset: "8", alignOffset: "0", collisionPadding: "8" }),
  update: ($, message) =>
    Message.match(message, {
      Chose: ({ name, value }) => $.set({ ...$.model, [name]: value }),
    }),
  view: (h, offsets) => {
    const placement = {
      align: "start",
      sideOffset: Number(offsets.sideOffset),
      alignOffset: Number(offsets.alignOffset),
      collisionPadding: Number(offsets.collisionPadding),
    } as const
    return h.div.attr("data-slot", "stack").children(
      h.div
        .attr("data-slot", "controls")
        .children(
          ...(Object.keys(choices) as Name[]).map((name) =>
            choice(
              h,
              choices[name].label,
              choices[name].values,
              offsets[name],
              (value) => Message.Chose({ name, value })
            )
          )
        ),
      Popover(h, {
        view: (popover) =>
          contents(h).children(
            popover.trigger(h.button).children("Delivery"),
            popover.present("content", placement)
              ? popover
                  .content(h.div, placement)
                  .children(
                    popover.title(h.h2).children("Delivery window"),
                    popover
                      .description(h.p)
                      .children("Arrives Tuesday between 9 AM and noon.")
                  )
              : null
          ),
      })
    )
  },
})

export { Example }
