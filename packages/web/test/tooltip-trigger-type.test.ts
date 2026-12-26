// @vitest-environment jsdom
import { beforeAll, expect, test } from "vitest"
import { defineButtonElements } from "../src/button"
import { defineTooltipElements } from "../src/tooltip"

const wait = () => new Promise((resolve) => setTimeout(resolve, 10))

beforeAll(() => {
  ;(
    Element.prototype as { getAnimations?: () => Animation[] }
  ).getAnimations ??= () => []
  defineTooltipElements()
  defineButtonElements()
})

test("a trigger keeps its button's submit or reset type, and gives a button with none type button", async () => {
  document.body.innerHTML = `
    <form>
      <ui-tooltip>
        <ui-tooltip-trigger><button type="submit">Save</button></ui-tooltip-trigger>
        <ui-tooltip-content>Save the draft</ui-tooltip-content>
      </ui-tooltip>
      <ui-tooltip>
        <ui-tooltip-trigger><button type="reset">Clear</button></ui-tooltip-trigger>
        <ui-tooltip-content>Clear the form</ui-tooltip-content>
      </ui-tooltip>
      <ui-tooltip>
        <ui-tooltip-trigger><button>Preview</button></ui-tooltip-trigger>
        <ui-tooltip-content>Preview the draft</ui-tooltip-content>
      </ui-tooltip>
    </form>`
  await wait()
  const types = [...document.querySelectorAll("button")].map((button) =>
    button.getAttribute("type")
  )
  expect(types).toEqual(["submit", "reset", "button"])
})

test("a trigger around a ui-button keeps the button's submit type", async () => {
  document.body.innerHTML = `
    <form>
      <ui-tooltip>
        <ui-tooltip-trigger>
          <ui-button><button type="submit">Save</button></ui-button>
        </ui-tooltip-trigger>
        <ui-tooltip-content>Save the draft</ui-tooltip-content>
      </ui-tooltip>
    </form>`
  await wait()
  expect(document.querySelector("button")!.getAttribute("type")).toBe("submit")
})
