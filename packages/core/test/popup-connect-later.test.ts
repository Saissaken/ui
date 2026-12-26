// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { createStore } from "../src/foundation/kernel/store"
import { createPopupLayer, modalTriple } from "../src/foundation/popups/popup"

Element.prototype.getAnimations ??= () => []

afterEach(() => {
  document.body.replaceChildren()
})

const settle = () => new Promise((done) => setTimeout(done))

function bindDetached() {
  const trigger = document.body.appendChild(document.createElement("button"))
  const view = document.createElement("div")
  const el = view.appendChild(document.createElement("div"))
  const store = createStore({ open: true, mounted: true }, [])
  const popup = createPopupLayer({
    preset: "popover",
    store,
    trigger: () => trigger,
    close: () => store.set({ open: false }),
    modal: () => modalTriple(false),
  })
  const unbind = popup.bind(el)
  return { view, el, popup, unbind }
}

test("an open popup whose content joins the page after it binds shows once it does", async () => {
  const { view, el, popup, unbind } = bindDetached()
  await settle()
  expect(el.hasAttribute("popover")).toBe(false)
  document.body.append(view)
  await settle()
  expect(popup.element()).toBe(el)
  expect(el.getAttribute("popover")).toBe("manual")
  unbind()
})

test("content that unbinds before it joins the page stays unshown", async () => {
  const { view, el, popup, unbind } = bindDetached()
  await settle()
  unbind()
  document.body.append(view)
  await settle()
  expect(popup.element()).toBeUndefined()
  expect(el.hasAttribute("popover")).toBe(false)
})
