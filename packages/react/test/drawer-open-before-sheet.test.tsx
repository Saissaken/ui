// @vitest-environment jsdom
import * as React from "react"
import { createRoot } from "react-dom/client"
import { expect, test } from "vitest"
import { Drawer, DrawerContent, DrawerTitle } from "../src/drawer"

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
Element.prototype.getAnimations ??= () => []
HTMLElement.prototype.showPopover ??= function () {}
HTMLElement.prototype.hidePopover ??= function () {}
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}

function ui(open: boolean) {
  return (
    <Drawer open={open}>
      <DrawerContent id="content">
        <DrawerTitle>Filters</DrawerTitle>
      </DrawerContent>
    </Drawer>
  )
}

test("a drawer mounted closed and opened by its open prop stays hidden until its sheet code arrives", async () => {
  const root = createRoot(
    document.body.appendChild(document.createElement("div"))
  )
  React.act(() => root.render(ui(false)))
  React.act(() => root.render(ui(true)))
  expect(document.getElementById("content")?.hidden).toBe(true)
  await React.act(async () => root.unmount())
  document.body.replaceChildren()
})
