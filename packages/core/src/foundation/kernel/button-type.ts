/** Whether `type` is a button's: `button`, `submit` or `reset`. */
function isButtonType(type: unknown): type is "button" | "submit" | "reset" {
  return type === "button" || type === "submit" || type === "reset"
}

/**
 * Whether an element takes a button's `type`: a `<button>`, an `<input>`, or
 * a custom element, which may submit a form by default without one.
 */
function takesButtonType(localName: string) {
  return (
    localName === "button" || localName === "input" || localName.includes("-")
  )
}

/**
 * Whether a `type` the part didn't write, like the author's `submit`, outranks
 * the part's own. A part's `button` only keeps a button from submitting its form.
 */
function outranksPartType(type: unknown, partType: unknown) {
  return partType === "button" && (type === "submit" || type === "reset")
}

export { isButtonType, outranksPartType, takesButtonType }
