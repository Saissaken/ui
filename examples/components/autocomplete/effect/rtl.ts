import { Html } from "@effect/ui/html"
import { Autocomplete } from "@ui-sdk/effect/autocomplete"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"

const cities = ["القاهرة", "القدس", "الرباط", "الرياض", "بيروت", "دبي", "عمّان"]

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attr("dir", "rtl").children(
      Autocomplete(h, {
        props: { inlineComplete: true },
        view: (autocomplete) =>
          contents(h).children(
            h.div
              .attr("data-slot", "stack")
              .children(
                autocomplete.label(h.label).children("المدينة"),
                autocomplete.input(h.input).attr("placeholder", "مثلاً: دبي")
              ),
            autocomplete.present("content")
              ? autocomplete
                  .content(h.div)
                  .children(
                    autocomplete
                      .list(h.div)
                      .children(
                        ...cities.map((city) =>
                          autocomplete
                            .item(h.div.key(city), { value: city })
                            .children(city)
                        )
                      )
                  )
              : null
          ),
      })
    ),
})

export { Example }
