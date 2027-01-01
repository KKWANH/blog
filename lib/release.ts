/** The commit that is running, so that a page left open can tell when a newer one is live. Empty in development. */
export const release = () => (process.env.VERCEL_GIT_COMMIT_SHA ?? '').slice(0, 7)
