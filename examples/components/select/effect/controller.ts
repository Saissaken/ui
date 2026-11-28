import { Command, UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import { contents } from "@ui-sdk/effect/primitive"
import {
  ConnectedSelect,
  createSelectController,
  Select,
} from "@ui-sdk/effect/select"
import { Effect, Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const statuses = [
  { value: "backlog", label: "Backlog" },
  { value: "todo", label: "Todo" },
  { value: "in-progress", label: "In Progress" },
  { value: "done", label: "Done" },
]

const status = createSelectController<string>()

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

const Message = UiSchema.TaggedEnum({
  Logged: { message: Schema.String },
  OpenedAndWaiting: {},
})

const OpenAndWait = Command.make("OpenAndWait", {}, () =>
  Effect.promise(() => status.open()).pipe(
    Effect.map(({ reason }) =>
      Message.Logged({
        message: `Closed by ${reason}, with ${status.getValue() ?? "nothing"}`,
      })
    )
  )
)

const control = <M>(h: Html.H<M>, label: string, run: () => void) =>
  h.button
    .key(label)
    .attr("type", "button")
    .on("click", () => {
      run()
      return undefined
    })
    .children(label)

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, {
      Logged: ({ message }) => $.emit(log(message)),
      OpenedAndWaiting: () => $.run(OpenAndWait.make()),
    }),
  view: (h) =>
    h.div.attr("data-slot", "stack").children(
      h.div.attr("data-slot", "controls").children(
        h.button
          .key("open")
          .attr("type", "button")
          .on("click", () => Message.OpenedAndWaiting())
          .children("Open and Wait"),
        control(h, "Mark Done", () => status.setValue("done")),
        control(h, "Clear", () => status.clear()),
        control(h, "Focus", () => status.focus())
      ),
      Field(h, {
        key: "field",
        view: (field) =>
          field.root(h.div).children(
            field.label(h.label).children("Status"),
            ConnectedSelect(h, {
              props: { controller: status },
              view: (remote) => {
                const value = remote.stateOf("value")
                return field
                  .control(remote.trigger(h.button, { named: true }))
                  .children(
                    remote
                      .value(h.span)
                      .children(
                        !value || value.placeholder
                          ? "Select a status"
                          : value.label
                      ),
                    chevron(h)
                  )
              },
            })
          ),
      }),
      Select(h, {
        key: "select",
        props: {
          controller: status,
          items: statuses,
          placeholder: "Select a status",
        },
        view: (select) => {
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
                  ? select.itemIndicator(h.span, indicator).children(check(h))
                  : null
              )
          }

          return contents(h).children(
            select.present("content")
              ? select.content(h.div).children(...statuses.map(option))
              : null
          )
        },
      })
    ),
})

export { Example }
