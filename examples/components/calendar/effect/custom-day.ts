import { Html } from "@effect/ui/html"
import { Calendar } from "@ui-sdk/effect/calendar"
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

const PreviousIcon = <M>(h: Html.H<M>) =>
  icon(h).children(h.path.attr("d", "m15 18-6-6 6-6"))

const NextIcon = <M>(h: Html.H<M>) =>
  icon(h).children(h.path.attr("d", "m9 18 6-6-6-6"))

const priceOf = (date: string) => 80 + ((Number(date.slice(8)) * 7) % 5) * 10

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Calendar(h, {
      props: { today: "2026-10-16", defaultValue: "2026-10-16" },
      view: (calendar) => {
        const grid = (offset: number) => {
          const id = String(offset)
          const state = calendar.stateOf("grid", { offset, id })
          return calendar.grid(h.table.key(id), { offset, id }).children(
            h.thead.children(
              calendar.weekdays(h.tr, { id }).children(
                ...state.weekdays.map((_, index) => {
                  const weekday = { index, id: `${offset}-${index}` }
                  const state = calendar.stateOf("weekday", weekday)
                  return calendar
                    .weekday(h.th.key(String(index)), weekday)
                    .attr("scope", "col")
                    .children(
                      h.abbr
                        .attrs({
                          title: state.name,
                          "data-weekend":
                            state.weekday === 0 || state.weekday === 6
                              ? "true"
                              : undefined,
                        })
                        .children(state.label)
                    )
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
                      const state = calendar.stateOf("day", day)
                      return calendar
                        .day(h.td.key(cell.date), day)
                        .children(
                          h.span
                            .attr("data-slot", "stack")
                            .children(
                              h.span.children(state.label),
                              !state.outside && !state.disabled
                                ? h.span
                                    .attr("data-slot", "hint")
                                    .children(`$${priceOf(state.date)}`)
                                : null
                            )
                        )
                    })
                  )
              )
            )
          )
        }
        return calendar
          .root(h.div)
          .children(
            h.div
              .attr("data-slot", "row")
              .children(
                calendar
                  .previous(h.button)
                  .attr("data-variant", "ghost")
                  .children(PreviousIcon(h)),
                calendar
                  .heading(h.h2)
                  .children(calendar.stateOf("heading").label),
                calendar
                  .next(h.button)
                  .attr("data-variant", "ghost")
                  .children(NextIcon(h))
              ),
            grid(0)
          )
      },
    }),
})

export { Example }
