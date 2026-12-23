import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Effect, Schema } from "effect"
import { expect, test } from "vitest"
import { DatePicker, type DatePickerValue } from "../src/date-picker"
import { mounted, tick } from "./helpers"

Element.prototype.getAnimations ??= () => []

const Message = UiSchema.TaggedEnum({
  Pick: { value: Schema.NullOr(Schema.String) },
})

// The app sets the value through the buttons, and takes the picker's own
// changes, like a controlled React field.
const App = Html.component({
  name: "App",
  model: Schema.NullOr(Schema.String),
  message: Message,
}).make({
  init: () => "2026-10-16",
  update: ($, message) =>
    Message.match(message, { Pick: ({ value }) => $.set(value) }),
  view: (h, value) =>
    h.div.children(
      h.button
        .class("later")
        .on("click", () => Message.Pick({ value: "2026-10-22" })),
      h.button
        .class("back")
        .on("click", () => Message.Pick({ value: "2026-10-16" })),
      DatePicker(h, {
        props: { locale: "en-US", value: value as DatePickerValue },
        onEmit: (event) =>
          event._tag === "ValueChange"
            ? Message.Pick({ value: event.args[0] as string | null })
            : undefined,
        view: (picker) => picker.input(h.input).attr("aria-label", "Due"),
      })
    ),
})

// The input's text is written two timer hops after a reset.
const settle = Effect.promise(
  () => new Promise((resolve) => setTimeout(() => setTimeout(resolve)))
).pipe(Effect.andThen(tick))

test("text that wasn't a date stays gone when the value comes back to the one it was typed over (#2446)", () =>
  mounted(App, (app) =>
    Effect.gen(function* () {
      const input = app.querySelector<HTMLInputElement>("input")!
      input.focus()
      input.value = "02/31/2026"
      input.dispatchEvent(new Event("input", { bubbles: true }))
      yield* tick
      input.blur()
      yield* settle
      expect(input.getAttribute("aria-invalid")).toBe("true")
      app.querySelector<HTMLButtonElement>(".later")!.click()
      yield* settle
      expect(input.value).toBe("10/22/2026")
      app.querySelector<HTMLButtonElement>(".back")!.click()
      yield* settle
      expect(input.value).toBe("10/16/2026")
      expect(input.getAttribute("aria-invalid")).not.toBe("true")
    })
  ))
