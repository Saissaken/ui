import { Html } from "@effect/ui/html"
import { DateInput } from "@ui-sdk/effect/date-input"
import { Field } from "@ui-sdk/effect/field"
import { Schema } from "effect"

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.attr("data-slot", "stack").children(
      Field(h, {
        key: "Date (en-GB)",
        view: (field) =>
          field.root(h.div).children(
            field.label(h.label).children("Date (en-GB)"),
            DateInput(h, {
              props: { locale: "en-GB", defaultValue: "2026-11-02" },
              view: (input) =>
                input.root(h.div).children(
                  ...input.stateOf("root").segments.map((segment) =>
                    segment.editable
                      ? input.segment(h.input.key(segment.key), {
                          segment,
                          id: segment.key,
                        })
                      : input
                          .segment(h.span.key(segment.key), {
                            segment,
                            id: segment.key,
                          })
                          .children(segment.text)
                  ),
                  input.hiddenInput(h.input)
                ),
            })
          ),
      }),
      Field(h, {
        key: "Datum (de-DE)",
        view: (field) =>
          field.root(h.div).children(
            field.label(h.label).children("Datum (de-DE)"),
            DateInput(h, {
              props: { locale: "de-DE", defaultValue: "2026-11-02" },
              view: (input) =>
                input.root(h.div).children(
                  ...input.stateOf("root").segments.map((segment) =>
                    segment.editable
                      ? input.segment(h.input.key(segment.key), {
                          segment,
                          id: segment.key,
                        })
                      : input
                          .segment(h.span.key(segment.key), {
                            segment,
                            id: segment.key,
                          })
                          .children(segment.text)
                  ),
                  input.hiddenInput(h.input)
                ),
            })
          ),
      }),
      Field(h, {
        key: "日付 (ja-JP)",
        view: (field) =>
          field.root(h.div).children(
            field.label(h.label).children("日付 (ja-JP)"),
            DateInput(h, {
              props: { locale: "ja-JP", defaultValue: "2026-11-02" },
              view: (input) =>
                input.root(h.div).children(
                  ...input.stateOf("root").segments.map((segment) =>
                    segment.editable
                      ? input.segment(h.input.key(segment.key), {
                          segment,
                          id: segment.key,
                        })
                      : input
                          .segment(h.span.key(segment.key), {
                            segment,
                            id: segment.key,
                          })
                          .children(segment.text)
                  ),
                  input.hiddenInput(h.input)
                ),
            })
          ),
      })
    ),
})

export { Example }
