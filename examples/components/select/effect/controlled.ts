import { Subscription, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import { Select } from "@ui-sdk/effect/select"
import { Effect, Queue, Schema, Stream } from "effect"
import { Log, log } from "../../../shared/effect/log"

const roles = [
  { value: "viewer", label: "Viewer" },
  { value: "commenter", label: "Commenter" },
  { value: "editor", label: "Editor" },
  { value: "admin", label: "Admin" },
  { value: "owner", label: "Owner" },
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

const refusals = new Set<() => void>()

function refuseOwner(next: string | null, details: { cancel: () => void }) {
  if (next === "owner") {
    details.cancel()
    for (const refused of refusals) {
      refused()
    }
  }
}

const Message = UiSchema.TaggedEnum({
  ChangedValue: { value: Schema.NullOr(Schema.String), reason: Schema.String },
  ChangedOpen: { open: Schema.Boolean, reason: Schema.String },
  SetValue: { value: Schema.String },
  Opened: {},
  Refused: {},
})

const refused = Subscription.make(
  "refused",
  Stream.callback<typeof Message.Type>((queue) =>
    Effect.acquireRelease(
      Effect.sync(() => {
        const listener = () => Queue.offerUnsafe(queue, Message.Refused())
        refusals.add(listener)
        return listener
      }),
      (listener) => Effect.sync(() => refusals.delete(listener))
    )
  )
)

const Example = Html.component({
  name: "Example",
  model: Schema.Struct({
    value: Schema.NullOr(Schema.String),
    open: Schema.Boolean,
  }),
  message: Message,
  events: Log,
}).make({
  init: () => ({ value: "viewer", open: false }),
  update: ($, message) =>
    Message.match(message, {
      ChangedValue: ({ value, reason }) =>
        $.evolve({ value }).emit(log(`value: ${value} (${reason})`)),
      ChangedOpen: ({ open, reason }) =>
        $.evolve({ open }).emit(log(`open: ${open} (${reason})`)),
      SetValue: ({ value }) => $.evolve({ value }),
      Opened: () => $.evolve({ open: true }),
      Refused: () => $.emit(log("Only the owner can transfer ownership")),
    }),
  subscriptions: () => [refused],
  view: (h, model) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .attr("type", "button")
          .on("click", () => Message.SetValue({ value: "editor" }))
          .children("Make Editor"),
        h.button
          .attr("type", "button")
          .on("click", () => Message.Opened())
          .children("Open")
      ),
      Field(h, {
        view: (field) =>
          field.root(h.div).children(
            field.label(h.label).children("Role"),
            Select(h, {
              props: {
                items: roles,
                value: model.value,
                open: model.open,
                onValueChange: refuseOwner,
              },
              onEmit: (event) => {
                switch (event._tag) {
                  case "ValueChange":
                    return Message.ChangedValue({
                      value: event.args[0],
                      reason: event.args[1].reason,
                    })
                  case "OpenChange":
                    return Message.ChangedOpen({
                      open: event.args[0],
                      reason: event.args[1].reason,
                    })
                  default:
                    return undefined
                }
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
                    ? select.content(h.div).children(...roles.map(option))
                    : null
                )
              },
            })
          ),
      })
    ),
})

export { Example }
