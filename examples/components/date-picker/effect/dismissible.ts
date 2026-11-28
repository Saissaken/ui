import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { DatePicker, type DatePickerValue } from "@ui-sdk/effect/date-picker"
import { Schema } from "effect"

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

const CalendarIcon = <M>(h: Html.H<M>) =>
  icon(h).children(
    h.path.attr("d", "M8 2v3"),
    h.path.attr("d", "M16 2v3"),
    h.rect.attrs({ x: "3", y: "3", width: "18", height: "18", rx: "2" }),
    h.path.attr("d", "M3 9h18")
  )

const PreviousIcon = <M>(h: Html.H<M>) =>
  icon(h).children(h.path.attr("d", "m15 18-6-6 6-6"))

const NextIcon = <M>(h: Html.H<M>) =>
  icon(h).children(h.path.attr("d", "m9 18 6-6-6-6"))

const Value = Schema.NullOr(
  Schema.Union([Schema.String, Schema.Array(Schema.String)])
)

const Message = UiSchema.TaggedEnum({
  Changed: { value: Value },
  Opened: {},
  Refused: {},
})

const Example = Html.component({
  name: "Example",
  model: Schema.Struct({ value: Value, asking: Schema.Boolean }),
  message: Message,
}).make({
  init: () => ({ value: null, asking: false }),
  update: ($, message) =>
    Message.match(message, {
      Changed: ({ value }) => $.set({ value, asking: false }),
      Opened: () => $.evolve({ asking: false }),
      Refused: () => $.evolve({ asking: true }),
    }),
  view: (h, model) =>
    DatePicker(h, {
      props: {
        mode: "range",
        defaultMonth: "2026-10",
        value: model.value as DatePickerValue,
        dismissible: model.value !== null,
      },
      onEmit: (event) => {
        switch (event._tag) {
          case "ValueChange":
            return Message.Changed({ value: event.args[0] })
          case "OpenChange":
            return event.args[0] ? Message.Opened() : undefined
          case "DismissAttempt":
            return Message.Refused()
          default:
            return undefined
        }
      },
      view: (picker) => {
        const grid = (offset: number) => {
          const id = String(offset)
          const state = picker.stateOf("grid", { offset, id })
          return picker.grid(h.table.key(id), { offset, id }).children(
            h.thead.children(
              picker.weekdays(h.tr, { id }).children(
                ...state.weekdays.map((_, index) => {
                  const weekday = { index, id: `${offset}-${index}` }
                  return picker
                    .weekday(h.th.key(String(index)), weekday)
                    .attr("scope", "col")
                    .children(picker.stateOf("weekday", weekday).label)
                })
              )
            ),
            h.tbody.children(
              ...state.weeks.map((week, index) =>
                picker
                  .week(h.tr.key(week[0]!.date), { id: `${offset}-${index}` })
                  .children(
                    ...week.map((cell) => {
                      if (cell.hidden) {
                        return h.td.key(cell.date)
                      }
                      const day = { value: cell.date, offset }
                      return picker
                        .day(h.td.key(cell.date), day)
                        .children(picker.stateOf("day", day).label)
                    })
                  )
              )
            )
          )
        }
        return picker.root(h.div).children(
          h.div.attr("data-slot", "row").children(
            picker
              .input(h.input.key("start"), { id: "start" })
              .attrs({ "aria-label": "Check in", placeholder: "Check in" }),
            h.span.attr("data-slot", "hint").children("–"),
            picker.input(h.input.key("end"), { end: true, id: "end" }).attrs({
              "aria-label": "Check out",
              placeholder: "Check out",
            }),
            picker
              .trigger(h.button)
              .attr("data-variant", "ghost")
              .children(CalendarIcon(h))
          ),
          picker.present("content")
            ? picker
                .content(h.div)
                .children(
                  h.div
                    .attr("data-slot", "row")
                    .children(
                      picker
                        .previous(h.button)
                        .attr("data-variant", "ghost")
                        .children(PreviousIcon(h)),
                      picker
                        .heading(h.h2)
                        .children(picker.stateOf("heading").label),
                      picker
                        .next(h.button)
                        .attr("data-variant", "ghost")
                        .children(NextIcon(h))
                    ),
                  grid(0),
                  model.asking
                    ? h.p
                        .attrs({ "data-slot": "hint", role: "alert" })
                        .children("Pick a check-out date to finish your stay.")
                    : null
                )
            : null
        )
      },
    }),
})

export { Example }
