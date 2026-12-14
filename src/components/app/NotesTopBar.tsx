import { useEffect, useState } from 'react'
import { RiMenuLine, RiSearchLine } from '@remixicon/react'
import { Button } from '@/components/base/buttons/button'
import { Kbd } from '@/components/base/kbd/kbd'
import { Drawer } from '@/components/base/drawer/drawer'
import { cx } from '@/utils/cx'
import { NotesSidebar, type NavGroup } from './NotesSidebar'

interface NotesTopBarProps {
  title: string
  sub?: string
  base: string
  groups: NavGroup[]
  activeCategory?: string
}

/** Mirrors the techlearn site's TopBar (menu button, title/sub, search pill, Drawer nav). */
export function NotesTopBar({ title, sub, base, groups, activeCategory }: NotesTopBarProps) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        window.location.href = `${base}/search/`
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [base])

  return (
    <>
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2">
          <Button
            variant="ghost"
            size="small"
            iconOnly
            leadingIcon={RiMenuLine}
            aria-label="打开导航"
            className="lg:hidden"
            onClick={() => setOpen(true)}
          />
          <div className="min-w-0">
            <p className="truncate text-body-medium text-text-primary">{title}</p>
            {sub && <p className="truncate text-caption-1-regular text-text-tertiary">{sub}</p>}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <a
            href={`${base}/search/`}
            className={cx(
              'hidden h-8 items-center gap-2 rounded-full bg-background-secondary-default px-3 text-body-2-regular text-text-tertiary sm:flex',
              'hover:bg-background-secondary-hover',
              'outline-none transition-colors focus-visible:ring-2 focus-visible:ring-border-focus-ring',
            )}
          >
            <RiSearchLine className="size-4" aria-hidden />
            搜索
            <Kbd>⌘K</Kbd>
          </a>
          <Button
            variant="ghost"
            size="small"
            iconOnly
            leadingIcon={RiSearchLine}
            aria-label="搜索"
            className="sm:hidden"
            onClick={() => {
              window.location.href = `${base}/search/`
            }}
          />
        </div>
      </header>

      <Drawer
        isOpen={open}
        onOpenChange={setOpen}
        placement="start"
        size="sm"
        aria-label="导航菜单"
        className="gap-0 overflow-visible border-0 bg-transparent p-0 shadow-none"
      >
        {({ close }) => (
          <NotesSidebar
            base={base}
            groups={groups}
            activeCategory={activeCategory}
            onNavigate={close}
          />
        )}
      </Drawer>
    </>
  )
}
