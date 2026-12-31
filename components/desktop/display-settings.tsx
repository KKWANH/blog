'use client'

import { useEffect, useState } from 'react'
import { Monitor } from 'lucide-react'
import { BarMenu } from '@/components/desktop/bar-menu'
import { currentDisplay, followSky, looks, petNames, setDisplay, wallpaperImage, wallpapers, type DisplaySetting } from '@/lib/display'
import { PetPicture } from '@/components/desktop/pet-picture'
import { MotionControl } from '@/components/motion-provider'
import { StatisticsPreference } from '@/components/visit-statistics'

/** Look, wallpaper and pet. Kept in this browser; lib/display.ts applies them before the first paint. */
export function DisplaySettings() {
  useEffect(() => {
    const timer = setInterval(followSky, 60_000)
    document.addEventListener('visibilitychange', followSky)
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', followSky) }
  }, [])
  return <BarMenu label="Display settings" className="display-settings" trigger={<Monitor aria-hidden="true" />}>{() => <Settings />}</BarMenu>
}

function Settings() {
  const [chosen, setChosen] = useState(currentDisplay)
  function choose(setting: DisplaySetting, value: string) { setDisplay(setting, value); setChosen(currentDisplay()) }
  return (
    <>
      <fieldset>
        <legend>Look</legend>
        <div className="display-looks">
          {looks.map(([value, label]) => <label key={value}><input type="radio" name="look" checked={chosen.look === value} onChange={() => choose('look', value)} />{label}</label>)}
        </div>
      </fieldset>
      <fieldset>
        <legend>Wallpaper</legend>
        <div className="display-wallpapers">
          {wallpapers.map(([value, label]) => <label key={value}><input type="radio" name="wallpaper" checked={chosen.wallpaper === value} onChange={() => choose('wallpaper', value)} />{value === 'auto' ? <i className="sky-preview" aria-hidden="true">{['day', 'sunset', 'night'].map((scene) => <b key={scene} style={{ backgroundImage: wallpaperImage(scene) }} />)}</i> : <i style={{ backgroundImage: wallpaperImage(value) }} aria-hidden="true" />}{label}</label>)}
        </div>
      </fieldset>
      <fieldset>
        <legend>Pet</legend>
        <div className="display-pets">
          {petNames.map(([value, label]) => <label key={value}><input type="radio" name="pet" checked={chosen.pet === value} onChange={() => choose('pet', value)} />{value === 'none' ? null : <PetPicture kind={value} act="sit" scale={2} />}{label}</label>)}
        </div>
      </fieldset>
      <fieldset>
        <legend>Stickers</legend>
        <div className="display-looks">
          {[['on', 'Stuck on'], ['off', 'Peeled off']].map(([value, label]) => <label key={value}><input type="radio" name="stickers" checked={chosen.stickers === value} onChange={() => choose('stickers', value)} />{label}</label>)}
        </div>
      </fieldset>
      <div className="display-more"><MotionControl /><StatisticsPreference /></div>
    </>
  )
}
