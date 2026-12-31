import { DeskClock } from '@/components/desktop/clock'
import { DisplaySettings } from '@/components/desktop/display-settings'
import { LanguageMenu } from '@/components/desktop/language-menu'
import { StartMenu } from '@/components/desktop/start-menu'
import { TaskButtons } from '@/components/desktop/task-buttons'

/** The taskbar: start menu, pages, language, display and clock. Always at the bottom, in both looks. */
export function SiteHeader() {
  return (
    <header className="notebook-header">
      <div className="header-inner">
        <StartMenu />
        <TaskButtons />
        <div className="header-controls">
          <LanguageMenu />
          <DisplaySettings />
          <DeskClock />
        </div>
      </div>
    </header>
  )
}
