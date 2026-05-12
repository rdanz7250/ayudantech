/**
 * Privy App ID: `NEXT_PUBLIC_PRIVY_APP_ID` when set; otherwise demo ID for local pitch recording only.
 * Delete `PITCH_PRIVY_APP_ID` before pushing to GitHub.
 */
const PITCH_PRIVY_APP_ID = "cmoos8fup00or0bl2cnfgg3r8"

export const PRIVY_APP_ID =
  (typeof process !== "undefined" && process.env.NEXT_PUBLIC_PRIVY_APP_ID?.trim()) ||
  PITCH_PRIVY_APP_ID

export const hasPrivyAppId = Boolean(PRIVY_APP_ID.trim())
