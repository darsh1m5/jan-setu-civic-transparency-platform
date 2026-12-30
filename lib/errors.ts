/** An expected failure whose message is safe to show to the user. */
export class ActionError extends Error {
  override name = 'ActionError'
}

export type ActionResult<T> = { ok: true; data: T } | { ok: false; error: string }

/**
 * Next.js hides thrown server-action messages in production builds, so mutations
 * return expected failures as values. Unexpected errors are logged, not leaked.
 */
export async function runAction<T>(action: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { ok: true, data: await action() }
  } catch (error) {
    if (error instanceof ActionError) return { ok: false, error: error.message }
    console.error(error)
    return { ok: false, error: 'Something went wrong. Please try again.' }
  }
}
