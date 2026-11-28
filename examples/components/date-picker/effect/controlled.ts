import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { DatePicker, type DatePickerValue } from "@ui-sdk/effect/date-picker"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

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
  Changed: { value: Value, reason: Schema.String },
})

const Example = Html.component({
  name: "Example",
  model: Value,
  message: Message,
  events: Log,
}).make({
  init: () => "2026-10-16",
  update: ($, message) =>
    Message.match(message, {
      Changed: ({ value, reason }) =>
        $.set(value).emit(log(`${value ?? "No date"} (${reason})`)),
    }),
  view: (h, value) =>
    DatePicker(h, {
      props: { value: value as DatePickerValue },
      onEmit: (event) =>
        event._tag === "ValueChange"
          ? Message.Changed({
              value: event.args[0],
              reason: event.args[1].reason,
            })
          : undefined,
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
        return picker
          .root(h.div)
          .children(
            h.div
              .attr("data-slot", "row")
              .children(
                picker
                  .input(h.input.key("start"), { id: "start" })
                  .attr("aria-label", "Due date"),
                picker
                  .trigger(h.button)
                  .attr("data-variant", "ghost")
                  .children(CalendarIcon(h))
              ),
            picker.hint(h.span).children(picker.stateOf("hint").placeholder),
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
                    grid(0)
                  )
              : null
          )
      },
    }),
})

export { Example }
