// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest"
import { menu } from "../src/components/menu/menu"
import { mount } from "../src/testing/mount"

const unmounts: (() => void)[] = []
afterEach(() => {
  unmounts.splice(0).forEach((unmount) => unmount())
  document.body.replaceChildren()
})

function mountWithSubmenu() {
  const root = mount(
    menu,
    {},
    `<div><trigger>Open</trigger><content><item value="apple">Apple</item><div data-submenu></div></content></div>`
  )
  const sub = mount(
    menu,
    { parent: root.api },
    `<span><trigger>More</trigger><content><item value="banana">Banana</item><item value="cherry">Cherry</item></content></span>`
  )
  unmounts.push(sub.unmount, root.unmount)
  root.part("content")!.querySelector("[data-submenu]")!.append(sub.root)
  return { root, sub }
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

test("typing after a hover opens a submenu searches the submenu", async () => {
  const { root, sub } = mountWithSubmenu()
  await root.click(root.part("trigger")!)
  await root.hover(sub.part("trigger")!)
  await wait(150)
  expect(sub.state.open).toBe(true)
  await root.keys("c")
  expect(document.activeElement?.textContent).toBe("Cherry")
})

test("typing after a click opens a submenu searches the submenu", async () => {
  const { root, sub } = mountWithSubmenu()
  await root.click(root.part("trigger")!)
  await root.click(sub.part("trigger")!)
  expect(sub.state.open).toBe(true)
  await root.keys("c")
  expect(document.activeElement?.textContent).toBe("Cherry")
})
