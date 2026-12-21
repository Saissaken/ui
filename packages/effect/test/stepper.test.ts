// The stepper's parts find their step through the `value` each one takes,
// move with Next and Back, keep later steps out of reach while linear, and
// report each change with its reason.
import { Html } from "effect/ui/html"
import { Effect, Schema } from "effect"
import { expect, test } from "vitest"
import { createStepperController, Stepper } from "../src/stepper"
import { mounted, renderToString, tick } from "./helpers"

const steps = [
  { value: "address", title: "Address", description: "Where it ships" },
  { value: "shipping", title: "Shipping", description: "How fast it comes" },
  { value: "payment", title: "Payment", description: "How you pay" },
]

const page = (
  props: Record<string, unknown>,
  completed: ReadonlyArray<string> = []
) =>
  Html.component({
    name: "Page",
    model: Schema.Null,
    message: Schema.Never,
  }).make({
    init: () => null,
    update: ($) => $.model,
    view: (h) =>
      Stepper(h, {
        props,
        view: (stepper) =>
          stepper
            .root(h.div)
            .attr("aria-label", "Checkout")
            .children(
              stepper.list(h.ol).children(
                ...steps.map((step, index) => {
                  const value = { value: step.value }
                  return stepper
                    .item(h.li.key(step.value), {
                      value: step.value,
                      completed: completed.includes(step.value),
                    })
                    .children(
                      stepper
                        .trigger(h.button, value)
                        .children(
                          stepper
                            .indicator(h.span, value)
                            .children(String(index + 1))
                        ),
                      stepper.title(h.div, value).children(step.title),
                      stepper
                        .description(h.div, value)
                        .children(step.description),
                      index < steps.length - 1
                        ? stepper.separator(h.div, value)
                        : null
                    )
                })
              ),
              ...steps
                .filter((step) =>
                  stepper.present("panel", { value: step.value })
                )
                .map((step) =>
                  stepper
                    .panel(h.div.key(step.value), { value: step.value })
                    .children(`${step.title} form`)
                ),
              stepper.previous(h.button).children("Back"),
              stepper.next(h.button).children("Next")
            ),
      }),
  })

const trigger = (app: HTMLElement, title: string) =>
  [
    ...app.querySelectorAll<HTMLButtonElement>('[data-slot="stepper-trigger"]'),
  ].find((button) =>
    button
      .getAttribute("aria-labelledby")
      ?.split(" ")
      .some((id) => app.querySelector(`[id="${id}"]`)?.textContent === title)
  )!

const button = (app: HTMLElement, name: string) =>
  [...app.querySelectorAll("button")].find((b) => b.textContent === name)!

test("each step is named by its title, and Next and Back move between them", () => {
  const changes: Array<string> = []
  return mounted(
    page({
      onValueChange: (value: string, details: { reason: string }) => {
        changes.push(`${value}:${details.reason}`)
      },
    }),
    (app) =>
      Effect.gen(function* () {
        const address = trigger(app, "Address")
        expect(address.getAttribute("aria-current")).toBe("step")
        expect(
          app.querySelector('[data-slot="stepper-panel"]')?.textContent
        ).toBe("Address form")
        expect(button(app, "Back").getAttribute("aria-disabled")).toBe("true")
        // Linear: a step past the next one is out of reach.
        expect(trigger(app, "Payment").getAttribute("aria-disabled")).toBe(
          "true"
        )
        expect(
          app
            .querySelector('[data-slot="stepper-separator"]')
            ?.getAttribute("aria-hidden")
        ).toBe("true")

        button(app, "Next").click()
        yield* tick
        expect(trigger(app, "Shipping").getAttribute("aria-current")).toBe(
          "step"
        )
        expect(
          app.querySelector('[data-slot="stepper-panel"]')?.textContent
        ).toBe("Shipping form")

        button(app, "Back").click()
        yield* tick
        expect(trigger(app, "Address").getAttribute("aria-current")).toBe(
          "step"
        )
        expect(changes).toEqual([
          "shipping:next-press",
          "address:previous-press",
        ])
      })
  )
})

test("a completed step lets a controller jump past it", () => {
  const controller = createStepperController()
  return mounted(page({ controller }, ["shipping"]), (app) =>
    Effect.gen(function* () {
      controller.setValue("payment")
      yield* tick
      expect(trigger(app, "Payment").getAttribute("aria-current")).toBe("step")
      expect(trigger(app, "Shipping").hasAttribute("data-complete")).toBe(true)
    })
  )
})

test("a server renders the default step current, with its panel", async () => {
  const html = await renderToString(page({ defaultValue: "shipping" }))
  expect(html).toContain("Shipping form")
  expect(html).not.toContain("Address form")
  expect(html).toMatch(/aria-current="step"/)
})
