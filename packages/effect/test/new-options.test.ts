// Options core added lately reach the Effect components like any other: a
// mixed toggle, a rating with no hover preview, and where a select's content
// puts focus.
import { Html } from "effect/ui/html"
import { Effect, Schema } from "effect"
import { expect, test } from "vitest"
import { Rating } from "../src/rating"
import { contents } from "../src/primitive"
import { createSelectController, Select } from "../src/select"
import { Toggle, type TogglePressedState } from "../src/toggle"
import { mounted, renderToString, tick } from "./helpers"

HTMLElement.prototype.showPopover ??= function () {}
HTMLElement.prototype.hidePopover ??= function () {}

const page = (view: (h: Html.H<never>) => unknown) =>
  Html.component({
    name: "Page",
    model: Schema.Null,
    message: Schema.Never,
  }).make({
    init: () => null,
    update: ($) => $.model,
    view: view as never,
  })

test("a mixed toggle reads as mixed, and a press asks for pressed", () => {
  const asked: Array<TogglePressedState> = []
  return mounted(
    page((h) =>
      Toggle(h, {
        props: {
          defaultPressed: "mixed",
          onPressedChange: (pressed: TogglePressedState) => {
            asked.push(pressed)
          },
        },
        view: (toggle) => toggle.root(h.button).children("Bold"),
      })
    ),
    (app) =>
      Effect.gen(function* () {
        const button = app.querySelector("button")!
        expect(button.getAttribute("aria-pressed")).toBe("mixed")
        expect(button.hasAttribute("data-mixed")).toBe(true)
        button.click()
        yield* tick
        expect(asked).toEqual([true])
        expect(button.getAttribute("aria-pressed")).toBe("true")
        expect(button.hasAttribute("data-mixed")).toBe(false)
      })
  )
})

test("a server renders a mixed toggle as mixed", async () => {
  const html = await renderToString(
    page((h) =>
      Toggle(h, {
        props: { defaultPressed: "mixed" },
        view: (toggle) => toggle.root(h.button).children("Bold"),
      })
    )
  )
  expect(html).toContain('aria-pressed="mixed"')
})

test.each([true, false])(
  "a rating previews the score under the pointer only with previewOnHover, here %s",
  (previewOnHover) =>
    mounted(
      page((h) =>
        Rating(h, {
          props: { max: 3, previewOnHover },
          view: (rating) =>
            rating
              .root(h.div)
              .children(
                ...[1, 2, 3].map((index) =>
                  rating
                    .item(h.span.key(String(index)), { index })
                    .children(rating.radio(h.span, { value: index }))
                )
              ),
        })
      ),
      (app) =>
        Effect.gen(function* () {
          const radio = app.querySelectorAll('[role="radio"]')[1]!
          radio.dispatchEvent(
            Object.assign(new MouseEvent("pointermove", { bubbles: true }), {
              pointerType: "mouse",
            })
          )
          yield* tick
          expect(app.querySelectorAll("[data-highlighted]").length > 0).toBe(
            previewOnHover
          )
        })
    )
)

test("a select's content takes where focus starts and where it goes on close", () => {
  const controller = createSelectController<string>()
  return mounted(
    page((h) =>
      contents(h).children(
        h.button.attr("id", "quantity").children("Quantity"),
        Select(h, {
          props: { controller },
          view: (select) =>
            select.root(h.div).children(
              select.trigger(h.button).children(select.value(h.span)),
              select
                .content(h.div, {
                  initialFocus: "#second",
                  finalFocus: "#quantity",
                })
                .children(
                  select
                    .list(h.div)
                    .children(
                      select
                        .item(h.div.key("a"), { value: "a" })
                        .attr("id", "first")
                        .children("A"),
                      select
                        .item(h.div.key("b"), { value: "b" })
                        .attr("id", "second")
                        .children("B")
                    )
                )
            ),
        })
      )
    ),
    (app) =>
      Effect.gen(function* () {
        controller.open()
        yield* tick
        yield* tick
        expect(app.ownerDocument.activeElement?.id).toBe("second")
        controller.close()
        yield* tick
        yield* tick
        expect(app.ownerDocument.activeElement?.id).toBe("quantity")
      })
  )
})
