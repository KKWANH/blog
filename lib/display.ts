export const DISPLAY_KEYS = { look: 'kwanho-look', wallpaper: 'kwanho-wallpaper', cat: 'kwanho-cat' } as const
export type DisplaySetting = keyof typeof DISPLAY_KEYS

export const looks = [['light', 'Light'], ['retro', 'Retro']] as const
/** The first is the default. Drawn ones live in public/wallpapers (scripts/build-desktop-art.mjs). */
export const wallpapers = [
  ['day', 'Day'], ['sunset', 'Sunset'], ['night', 'Night'], ['snow', 'Snow'], ['sea', 'Sea'], ['space', 'Space'],
  ['wafer', 'Wafer'], ['confetti', 'Confetti'], ['map', 'Travel map'], ['plain', 'Plain'],
] as const
export const wallpaperImage = (name: string) => name === 'plain' ? undefined : name === 'map' ? 'url(/wallpaper.svg)' : `url(/wallpapers/${name}.png)`

export function currentDisplay() {
  const { look = 'light', wallpaper = wallpapers[0][0], cat = 'on' } = document.documentElement.dataset
  return { look, wallpaper, cat }
}
export function setDisplay(setting: DisplaySetting, value: string) {
  document.documentElement.dataset[setting] = value
  try { localStorage.setItem(DISPLAY_KEYS[setting], value) } catch {}
}

/** Runs in <head> so a saved look never flashes in after the default one. */
export const displayScript = `try{var d=document.documentElement.dataset,k=${JSON.stringify(DISPLAY_KEYS)};for(var n in k){var v=localStorage.getItem(k[n]);if(/^[a-z]+$/.test(v||''))d[n]=v}}catch(e){}`
