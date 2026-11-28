import { Html } from "@effect/ui/html"
import { Field } from "@ui-sdk/effect/field"
import {
  createTokenInputController,
  type Token,
  TokenInput,
  type TokenInputValue,
} from "@ui-sdk/effect/token-input"
import { Schema } from "effect"

const draft: TokenInputValue = [
  "Compare ",
  { type: "file", value: "src/routes.ts", label: "routes.ts" },
  " with ",
]

const loadFile = () => new Promise<void>((resolve) => setTimeout(resolve, 800))

const prompt = createTokenInputController()

const firstToken = () =>
  prompt
    .getValue()
    .find((segment): segment is Token => typeof segment !== "string")

const Example = Html.component({
  name: "Example",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) => {
    const button = (label: string, run: () => void) =>
      h.button
        .key(label)
        .attr("type", "button")
        .on("click", () => {
          run()
          return undefined
        })
        .children(label)
    return h.div.attr("data-slot", "stack").children(
      h.div
        .attr("data-slot", "controls")
        .on("mousedown", () => undefined, { preventDefault: "always" })
        .children(
          button("Attach File", () =>
            prompt.insert(
              { type: "file", value: "package.json", label: "package.json" },
              { at: "end", resolve: loadFile() }
            )
          ),
          button("Show Path", () => {
            const token = firstToken()
            if (token) {
              prompt.updateToken(token.id!, { label: token.value })
            }
          }),
          button("Remove First", () => {
            const token = firstToken()
            if (token) {
              prompt.removeToken(token.id!)
            }
          }),
          button("Undo", () => prompt.undo()),
          button("Clear", () => prompt.clear())
        ),
      Field(h, {
        view: (field) =>
          field.root(h.div).children(
            field.label(h.label).children("Prompt"),
            TokenInput(h, {
              props: { controller: prompt, defaultValue: draft },
              view: (input) => input.editor(field.control(h.div)),
            })
          ),
      })
    )
  },
})

export { Example }
