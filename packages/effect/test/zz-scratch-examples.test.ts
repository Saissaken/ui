// @vitest-environment happy-dom
import { expect, it } from "vitest"
import { mount } from "../../../examples/mount/effect"

const wait = (ms = 50) => new Promise((r) => setTimeout(r, ms))
const names = ["basic","animation","controlled","disabled","find-in-page","icons","indicator","keep-mounted","line","links","loop","manual","render","rtl","vertical"]

for (const name of names) {
  it(`mounts ${name}`, async () => {
    const module = await import(`../../../examples/components/tabs/effect/${name}.ts`)
    const host = document.body.appendChild(document.createElement("div"))
    const logs: string[] = []
    host.addEventListener("example-log", (e) => logs.push((e as CustomEvent).detail))
    const cleanup = mount(module, host)
    await wait()
    const tabs = [...host.querySelectorAll('[role="tab"]')] as HTMLElement[]
    expect(tabs.length).toBeGreaterThan(1)
    expect(host.querySelectorAll('[role="tabpanel"]:not([hidden])').length).toBe(1)
    tabs[1].click()
    await wait()
    expect(tabs[1].getAttribute("aria-selected"), name).toBe(name === "disabled" ? "true" : "true")
    const panel = host.querySelector('[role="tabpanel"]:not([hidden])')!
    expect(panel.getAttribute("aria-labelledby")).toBe(tabs[1].id)
    if (name === "controlled") {
      console.log("L1", logs)
      ;(host.querySelector('[data-slot="controls"] button') as HTMLElement).click()
      await wait()
      expect(tabs[2].getAttribute("aria-selected")).toBe("true")
      console.log("LOGS", logs)
    }
    if (name === "indicator") {
      ;(host.querySelectorAll('[data-slot="controls"] button')[1] as HTMLElement).click()
      await wait()
      expect(host.querySelector('[data-slot="tabs"]')!.getAttribute("data-orientation")).toBe("vertical")
    }
    if (name === "disabled") {
      tabs[2].click(); await wait()
      expect(tabs[2].getAttribute("aria-selected")).toBe("false")
    }
    if (name === "keep-mounted" || name === "manual") console.log(name, host.innerHTML.slice(0, 1500))
    cleanup()
    await wait()
    console.log(name, "after cleanup children:", host.children.length)
  })
}
