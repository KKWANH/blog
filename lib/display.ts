export const DISPLAY_KEYS = { look: 'kwanho-look', wallpaper: 'kwanho-wallpaper', pet: 'kwanho-pet', window: 'kwanho-window', stickers: 'kwanho-sticker-sheet' } as const
export type DisplaySetting = keyof typeof DISPLAY_KEYS

export const looks = [['light', 'Light'], ['retro', 'Retro']] as const
/** The first is the default: Day, Sunset and Night by the visitor's clock (see `sky` below). Drawn ones live in public/wallpapers (scripts/build-desktop-art.mjs). */
export const wallpapers = [
  ['auto', 'Time of day'], ['day', 'Day'], ['sunset', 'Sunset'], ['night', 'Night'], ['snow', 'Snow'], ['sea', 'Sea'], ['space', 'Space'],
  ['wafer', 'Wafer'], ['confetti', 'Confetti'], ['map', 'Travel map'], ['plain', 'Plain'],
] as const
/** The drawings are public/pets/*.png (scripts/build-pets.mjs); "none" loads no pet code at all. */
export const petNames = [['cat', 'Cat'], ['shadow', 'Black cat'], ['grey', 'Grey cat'], ['husky', 'Husky'], ['puppy', 'Puppy'], ['fox', 'Fox'], ['robot', 'Robot'], ['none', 'None']] as const
export const wallpaperImage = (name: string) => name === 'plain' ? undefined : name === 'map' ? 'url(/wallpaper.svg)' : `url(/wallpapers/${name}.png)`

export function currentDisplay() {
  const { look = 'light', wallpaper = wallpapers[0][0], pet = petNames[0][0], window = 'normal', stickers = 'on' } = document.documentElement.dataset
  return { look, wallpaper, pet, window, stickers }
}
export function setDisplay(setting: DisplaySetting, value: string) {
  document.documentElement.dataset[setting] = value
  try { localStorage.setItem(DISPLAY_KEYS[setting], value) } catch {}
  followSky()
  dispatchEvent(new Event('desk:display'))
}

/**
 * The sky through the day: [hour, scene]. Between two entries with different scenes the second fades in over the first;
 * sunset also serves as dawn. The three pictures are one landscape in another light, so the fade looks like the light changing.
 */
const sky = [[0, 'night'], [5.5, 'night'], [7, 'sunset'], [8.5, 'day'], [16.5, 'day'], [18.5, 'sunset'], [19.5, 'sunset'], [21, 'night'], [24, 'night']]
/** Sets data-sky (the scene below), --sky-next (the scene fading in) and --sky-mix (how far it is). Kept as text because the head script needs it too. */
const skySource = `var e=document.documentElement,w=e.dataset.wallpaper,t=new Date,h=t.getHours()+t.getMinutes()/60,s=${JSON.stringify(sky)},i=1;if(!w||w==='auto'){while(s[i][0]<=h)i++;var a=s[i-1],b=s[i],m=a[1]===b[1]?0:(h-a[0])/(b[0]-a[0]);e.dataset.sky=a[1];e.style.setProperty('--sky-next',m?'url(/wallpapers/'+b[1]+'.png)':'none');e.style.setProperty('--sky-mix',m.toFixed(3))}`
/** Moves the sky to the present minute. The function itself comes from the head script. */
export const followSky = () => (globalThis as { deskSky?: () => void }).deskSky?.()

/** Runs in <head> so a saved look never flashes in after the default one. */
export const displayScript = `try{var d=document.documentElement.dataset,k=${JSON.stringify(DISPLAY_KEYS)};for(var n in k){var v=localStorage.getItem(k[n]);if(/^[a-z]+$/.test(v||''))d[n]=v}}catch(e){}window.deskSky=function(){${skySource}};deskSky()`
