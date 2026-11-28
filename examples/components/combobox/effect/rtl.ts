import { Html } from "@effect/ui/html"
import { Combobox } from "@ui-sdk/effect/combobox"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const cities = [
  { value: "cairo", label: "القاهرة" },
  { value: "dubai", label: "دبي" },
  { value: "riyadh", label: "الرياض" },
  { value: "beirut", label: "بيروت" },
  { value: "amman", label: "عمّان" },
  { value: "rabat", label: "الرباط" },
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

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attr("dir", "rtl").children(
      Combobox(h, {
        view: (combobox) =>
          contents(h).children(
            h.div
              .attr("data-slot", "stack")
              .children(
                combobox.label(h.label).children("المدينة"),
                h.div
                  .attr("data-slot", "row")
                  .children(
                    combobox
                      .input(h.input)
                      .attr("placeholder", "ابحث عن مدينة…"),
                    combobox
                      .trigger(h.button)
                      .attr("aria-label", "عرض المدن")
                      .children(chevron(h))
                  )
              ),
            combobox.present("content")
              ? combobox.content(h.div).children(
                  combobox.present("empty")
                    ? combobox
                        .empty(h.div)
                        .children(
                          combobox.stateOf("empty").empty
                            ? "لا توجد نتائج."
                            : null
                        )
                    : null,
                  combobox.list(h.div).children(
                    ...cities.map((city) => {
                      const indicator = { item: city.value }
                      return combobox
                        .item(h.div.key(city.value), {
                          value: city.value,
                          label: city.label,
                        })
                        .children(
                          city.label,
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
    ),
})

export { Example }
