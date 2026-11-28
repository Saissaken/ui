import { UiSchema } from "@effect/ui"
import { Schema } from "effect"

const Log = UiSchema.TaggedEnum({ Log: { message: Schema.String } })

function log(message: string) {
  return Log.Log({ message })
}

export { Log, log }
