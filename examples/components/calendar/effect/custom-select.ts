import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Calendar } from "@ui-sdk/effect/calendar"
import { contents } from "@ui-sdk/effect/primitive"
import { Select } from "@ui-sdk/effect/select"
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

const ChevronIcon = <M>(h: Html.H<M>) =>
  icon(h).children(h.path.attr("d", "m6 9 6 6 6-6"))

const CheckIcon = <M>(h: Html.H<M>) =>
  icon(h).children(h.path.attr("d", "M20 6 9 17l-5-5"))

const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
].map((label, index) => ({ value: String(index + 1).padStart(2, "0"), label }))
const years = ["2024", "2025", "2026", "2027", "2028"].map((year) => ({
  value: year,
  label: year,
}))

const Message = UiSchema.TaggedEnum({
  Showed: { month: Schema.String },
})

const picker = <M>(
  h: Html.H<M>,
  label: string,
  items: ReadonlyArray<{ value: string; label: string }>,
  value: string,
  choose: (next: string) => M
) =>
  Select(h, {
    key: label,
    props: { items: [...items], value },
    onEmit: (event) =>
      event._tag === "ValueChange" && event.args[0]
        ? choose(event.args[0])
        : undefined,
    view: (select) => {
      const shown = select.stateOf("value")
      return contents(h).children(
        select
          .trigger(h.button)
          .attr("aria-label", label)
          .children(
            select
              .value(h.span)
              .children(shown.placeholder ? null : shown.label),
            ChevronIcon(h)
          ),
        select.present("content")
          ? select.content(h.div).children(
              ...items.map((option) => {
                const indicator = { item: option.value }
                return select
                  .item(h.div.key(option.value), { value: option.value })
                  .children(
                    option.label,
                    select.present("item-indicator", indicator)
                      ? select
                          .itemIndicator(h.span, indicator)
                          .children(CheckIcon(h))
                      : null
                  )
              })
            )
          : null
      )
    },
  })

const Example = Html.component({
  name: "Example",
  model: Schema.String,
  message: Message,
}).make({
  init: () => "2026-10",
  update: ($, message) =>
    Message.match(message, {
      Showed: ({ month }) => $.set(month),
    }),
  view: (h, month) => {
    const [year, monthOfYear] = month.split("-") as [string, string]
    return Calendar(h, {
      props: {
        month,
        defaultValue: "2026-10-16",
        min: "2024-01-01",
        max: "2028-12-31",
      },
      onEmit: (event) =>
        event._tag === "MonthChange"
          ? Message.Showed({ month: event.args[0] })
          : undefined,
      view: (calendar) => {
        const grid = (offset: number) => {
          const id = String(offset)
          const state = calendar.stateOf("grid", { offset, id })
          return calendar.grid(h.table.key(id), { offset, id }).children(
            h.thead.children(
              calendar.weekdays(h.tr, { id }).children(
                ...state.weekdays.map((_, index) => {
                  const weekday = { index, id: `${offset}-${index}` }
                  return calendar
                    .weekday(h.th.key(String(index)), weekday)
                    .attr("scope", "col")
                    .children(calendar.stateOf("weekday", weekday).label)
                })
              )
            ),
            h.tbody.children(
              ...state.weeks.map((week, index) =>
                calendar
                  .week(h.tr.key(week[0]!.date), { id: `${offset}-${index}` })
                  .children(
                    ...week.map((cell) => {
                      if (cell.hidden) {
                        return h.td.key(cell.date)
                      }
                      const day = { value: cell.date, offset }
                      return calendar
                        .day(h.td.key(cell.date), day)
                        .children(calendar.stateOf("day", day).label)
                    })
                  )
              )
            )
          )
        }
        return calendar.root(h.div).children(
          h.div.attr("data-slot", "row").children(
            calendar.heading(h.h2).children(calendar.stateOf("heading").label),
            picker(h, "Month", months, monthOfYear, (next) =>
              Message.Showed({ month: `${year}-${next}` })
            ),
            picker(h, "Year", years, year, (next) =>
              Message.Showed({ month: `${next}-${monthOfYear}` })
            )
          ),
          grid(0)
        )
      },
    })
  },
})

export { Example }
