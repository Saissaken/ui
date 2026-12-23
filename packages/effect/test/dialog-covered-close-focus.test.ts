// @vitest-environment happy-dom
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Effect, Schema } from "effect"
import { expect, test } from "vitest"
import { Dialog } from "../src/dialog"
import { contents } from "../src/primitive"
import { mounted, tick } from "./helpers"

Element.prototype.getAnimations ??= () => []
HTMLElement.prototype.showPopover ??= function () {}
HTMLElement.prototype.hidePopover ??= function () {}
// happy-dom has no top layer or layout, so open popovers show and
// visibility follows display.
document.head.append(
  Object.assign(document.createElement("style"), {
    textContent: "[popover][data-open] { display: block !important }",
  })
)
Element.prototype.checkVisibility ??= function (this: Element) {
  for (let node: Element | null = this; node; node = node.parentElement) {
    if (getComputedStyle(node).display === "none") {
      return false
    }
  }
  return this.isConnected
}

const Message = UiSchema.TaggedEnum({ Open: {}, Send: {}, Cover: {} })
const Model = Schema.Struct({
  form: Schema.Boolean,
  confirm: Schema.Boolean,
  covered: Schema.Boolean,
})

// The app closes the form after the confirm dialog opened over it, keeping
// the form's content mounted (#2442).
const App = Html.component({
  name: "App",
  model: Model,
  message: Message,
}).make({
  init: () => ({ form: false, confirm: false, covered: false }),
  update: ($, message) =>
    Message.match(message, {
      Open: () => $.evolve({ form: true }),
      Send: () => $.evolve({ confirm: true }),
      Cover: () => $.evolve({ covered: true }),
    }),
  view: (h, { form, confirm, covered }) =>
    h.div.children(
      h.button.on("click", () => Message.Open()).children("Open"),
      h.button.on("click", () => Message.Cover()).children("Cover"),
      Dialog(h, {
        key: "form",
        props: { open: form && !covered },
        view: (dialog) =>
          dialog.present("content")
            ? dialog
                .content(h.div, { keepMounted: covered })
                .children(
                  dialog.title(h.h2).children("Form"),
                  h.button.on("click", () => Message.Send()).children("Send")
                )
            : contents(h),
      }),
      Dialog(h, {
        key: "confirm",
        props: { open: confirm },
        view: (dialog) =>
          dialog.present("content")
            ? dialog
                .content(h.div)
                .children(
                  dialog.title(h.h2).children("Confirm"),
                  h.input.attr("aria-label", "Code")
                )
            : contents(h),
      })
    ),
})

test("a dialog the app closes after another opened over it leaves focus in the one on top", () =>
  mounted(App, () =>
    Effect.gen(function* () {
      const button = (name: string) =>
        [...document.querySelectorAll("button")].find(
          (el) => el.textContent === name
        )!
      for (const name of ["Open", "Send"]) {
        button(name).focus()
        button(name).click()
        yield* tick
      }
      // The app closes the form after the confirm dialog opened, without
      // moving focus.
      button("Cover").click()
      yield* tick
      expect(document.activeElement?.getAttribute("aria-label")).toBe("Code")
    })
  ))
