import { Html } from "effect/ui/html"
import { Schema } from "effect"
import { expect, test } from "vitest"
import { Field } from "../src/field"
import { Rating } from "../src/rating"
import { renderToString } from "./helpers"

// The server's HTML names a read-only rating in a field by the field's label,
// as the hydrated page does, though the rating renders a score's aria-label.
test("the server names a read-only rating in a field by the field's label", async () => {
  const html = await renderToString(
    Html.component({
      name: "Scored",
      model: Schema.Null,
      message: Schema.Never,
    }).make({
      init: () => null,
      update: ($) => $.model,
      view: (h) =>
        Field(h, {
          view: (field) =>
            field.root(h.div).children(
              field.label(h.label).children("Guest score"),
              Rating(h, {
                props: {
                  value: 4.2,
                  readOnly: true,
                  getValueLabel: (value: number, max: number) =>
                    `Average rating: ${value} out of ${max}`,
                },
                view: (rating) => rating.root(field.control(h.div)),
              })
            ),
        }),
    }) as never
  )
  const label = html.match(/<label[^>]*\sid="([^"]+)"/)?.[1]
  const rating = html.match(/<div data-slot="rating"[^>]*>/)?.[0]
  expect(label).toBeTruthy()
  expect(rating).toContain(`aria-labelledby="${label}"`)
})
