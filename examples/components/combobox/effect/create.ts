import { Subscription, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import {
  Combobox,
  comboboxChips,
  comboboxCreate,
} from "@ui-sdk/effect/combobox"
import { contents } from "@ui-sdk/effect/primitive"
import { Effect, Queue, Schema, Stream } from "effect"

const ComboboxWithChipsAndCreate = Combobox.with(comboboxChips, comboboxCreate)

const initialLabels = [
  "Bug",
  "Feature",
  "Documentation",
  "Design",
  "Performance",
  "Security",
  "Testing",
]

function saveLabel(name: string) {
  return new Promise<void>((resolve, reject) =>
    setTimeout(
      () =>
        name.length > 20
          ? reject(new Error("Labels are 20 characters at most."))
          : resolve(),
      800
    )
  )
}

const Message = UiSchema.TaggedEnum({
  Changed: { value: Schema.Array(Schema.String) },
  Created: { label: Schema.String },
})

const listeners = new Set<(label: string) => void>()

const created = Subscription.make(
  "created",
  Stream.callback<typeof Message.Type>((queue) =>
    Effect.acquireRelease(
      Effect.sync(() => {
        const listener = (label: string) =>
          Queue.offerUnsafe(queue, Message.Created({ label }))
        listeners.add(listener)
        return listener
      }),
      (listener) => Effect.sync(() => listeners.delete(listener))
    )
  )
)

const create = {
  minLength: 2,
  onCreate: async (query: string) => {
    await saveLabel(query)
    for (const listener of listeners) {
      listener(query)
    }
  },
}

const spinner = <M>(h: Html.H<M>) =>
  svg(h)
    .attr("data-slot", "spinner")
    .children(h.path.attr("d", "M21 12a9 9 0 1 1-6.219-8.56"))

const plus = <M>(h: Html.H<M>) =>
  svg(h).children(
    h.path.key("a").attr("d", "M5 12h14"),
    h.path.key("b").attr("d", "M12 5v14")
  )

const Model = Schema.Struct({
  labels: Schema.Array(Schema.String),
  value: Schema.Array(Schema.String),
})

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

const check = <M>(h: Html.H<M>) =>
  svg(h).children(h.path.attr("d", "M20 6 9 17l-5-5"))
const remove = <M>(h: Html.H<M>) =>
  svg(h).children(
    h.path.key("a").attr("d", "M18 6 6 18"),
    h.path.key("b").attr("d", "m6 6 12 12")
  )

const Example = Html.component({
  name: "Example",
  model: Model,
  message: Message,
}).make({
  init: () => ({ labels: initialLabels, value: ["Bug"] }),
  update: ($, message) =>
    Message.match(message, {
      Changed: ({ value }) => $.evolve({ value: () => value }),
      Created: ({ label }) =>
        $.evolve({
          labels: (labels) => [...labels, label],
          value: (value) => [...value, label],
        }),
    }),
  subscriptions: () => [created],
  view: (h, model) =>
    ComboboxWithChipsAndCreate(h, {
      props: { multiple: true, value: [...model.value] },
      onEmit: (event) =>
        event._tag === "ValueChange"
          ? Message.Changed({ value: event.args[0] })
          : undefined,
      view: (combobox) => {
        const state = combobox.stateOf("create", create)
        return contents(h).children(
          h.div.attr("data-slot", "stack").children(
            combobox.label(h.label).children("Labels"),
            combobox.chips(h.div).children(
              ...model.value.map((label) => {
                const chip = { value: label }
                return combobox
                  .chip(h.span.key(label), chip)
                  .children(
                    label,
                    combobox
                      .chipRemove(h.button, chip)
                      .attr("aria-label", `Remove ${label}`)
                      .children(remove(h))
                  )
              }),
              combobox
                .input(h.input)
                .attr("placeholder", "Add or create a label…")
            )
          ),
          combobox.present("content")
            ? combobox.content(h.div).children(
                combobox.list(h.div).children(
                  ...model.labels.map((label) => {
                    const indicator = { item: label }
                    return combobox
                      .item(h.div.key(label), { value: label })
                      .children(
                        label,
                        combobox.present("item-indicator", indicator)
                          ? combobox
                              .itemIndicator(h.span, indicator)
                              .children(check(h))
                          : null
                      )
                  }),
                  combobox.present("create", create)
                    ? combobox
                        .create(h.div.key("create"), create)
                        .children(
                          ...(state.pending
                            ? [spinner(h), `Creating “${state.query}”…`]
                            : [
                                plus(h),
                                h.span
                                  .attr("data-slot", "stack")
                                  .children(
                                    `Create “${state.query}”`,
                                    state.error
                                      ? h.span
                                          .attr("data-slot", "hint")
                                          .children(
                                            (state.error as Error).message
                                          )
                                      : null
                                  ),
                              ])
                        )
                    : null
                )
              )
            : null
        )
      },
    }),
})

export { Example }
