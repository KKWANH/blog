export const DISPLAY_KEYS = { look: 'kwanho-look', wallpaper: 'kwanho-wallpaper' } as const

/** Runs in <head> so a saved look never flashes in after the default one. */
export const displayScript = `try{var d=document.documentElement.dataset,k=${JSON.stringify(DISPLAY_KEYS)};for(var n in k){var v=localStorage.getItem(k[n]);if(/^[a-z]+$/.test(v||''))d[n]=v}}catch(e){}`
