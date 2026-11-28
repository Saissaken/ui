import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Autocomplete } from "@ui-sdk/effect/autocomplete"
import { contents } from "@ui-sdk/effect/primitive"
import { Schema } from "effect"
import { Log, log } from "../../../shared/effect/log"

const recent = ["react hooks", "tailwind grid", "web components", "vue v-model"]

const Message = UiSchema.TaggedEnum({
  Searched: { value: Schema.String },
})

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Message,
  events: Log,
}).make({
  init: () => null,
  update: ($, message) =>
    Message.match(message, {
      Searched: ({ value }) => $.emit(log(`Searched “${value}”`)),
    }),
  view: (h) =>
    h.form
      .attrs({ role: "search", "data-slot": "stack" })
      .on("submit", () => undefined)
      .children(
        Autocomplete(h, {
          props: { submitOnSelect: true, name: "q" },
          onEmit: (event) =>
            event._tag === "Submit"
              ? Message.Searched({ value: event.args[0] })
              : undefined,
          view: (autocomplete) =>
            contents(h).children(
              autocomplete.input(h.input).attrs({
                type: "search",
                "aria-label": "Search",
                placeholder: "Search…",
              }),
              autocomplete.present("content")
                ? autocomplete
                    .content(h.div)
                    .children(
                      autocomplete
                        .empty(h.div)
                        .children(
                          autocomplete.stateOf("empty").empty
                            ? "No results."
                            : null
                        ),
                      autocomplete
                        .list(h.div)
                        .children(
                          ...recent.map((search) =>
                            autocomplete
                              .item(h.div.key(search), { value: search })
                              .children(search)
                          )
                        )
                    )
                : null
            ),
        })
      ),
})

export { Example }
