import type { SVGProps } from 'react'
import { RiBookOpenLine, RiSearchLine } from '@remixicon/react'
import { Counter } from '@/components/base/badges/counter'
import { Kbd } from '@/components/base/kbd/kbd'
import { ThemeToggle } from '@/components/application/theme/theme-toggle'
import { cx } from '@/utils/cx'

export interface NavGroup {
  id: string
  title: string
  count: number
}

interface NotesSidebarProps {
  base: string
  groups: NavGroup[]
  activeCategory?: string
  onNavigate?: () => void
}

const ROW =
  'rounded-2lg outline-none transition-colors focus-visible:ring-2 focus-visible:ring-border-focus-ring'

function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path d="M4 5.5C4 4.67 4.67 4 5.5 4H11v15H5.5A1.5 1.5 0 0 0 4 20.5V5.5Z" fill="currentColor" />
      <path
        d="M20 5.5c0-.83-.67-1.5-1.5-1.5H13v15h5.5a1.5 1.5 0 0 1 1.5 1.5V5.5Z"
        fill="currentColor"
        opacity=".65"
      />
    </svg>
  )
}

/**
 * Same shell as the techlearn site's Sidebar (floating panel, gradient selected
 * row, search pill, theme toggle at the bottom), with categories as the nav.
 */
export function NotesSidebar({ base, groups, activeCategory, onNavigate }: NotesSidebarProps) {
  const total = groups.reduce((sum, group) => sum + group.count, 0)

  return (
    <nav
      aria-label="主导航"
      className="flex h-full min-h-0 flex-col rounded-3xl border border-border-button-white bg-background-secondary-default p-[5px] shadow-sidebar"
    >
      <div className="flex min-h-0 flex-1 flex-col px-2 pt-2">
        <a href={`${base}/`} onClick={onNavigate} className={cx('flex items-center gap-2.5 p-2', ROW)}>
          <span className="flex size-8 shrink-0 items-center justify-center rounded-2lg bg-linear-to-b from-accent-500 to-accent-600 text-white shadow-xs">
            <Logo className="size-4" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-title-3-semibold text-text-primary">TechLearn</span>
            <span className="block truncate text-caption-2-regular text-text-tertiary">笔记</span>
          </span>
        </a>

        <a
          href={`${base}/search/`}
          onClick={onNavigate}
          className={cx(
            'mt-2 flex h-9 w-full items-center gap-2 rounded-full bg-background-tertiary-default px-3 text-body-regular text-text-tertiary',
            'hover:bg-background-tertiary-hover',
            ROW,
          )}
        >
          <RiSearchLine className="size-4 shrink-0" aria-hidden />
          <span className="flex-1 text-start">搜索</span>
          <Kbd>⌘K</Kbd>
        </a>

        <div className="mt-2 min-h-0 flex-1 overflow-y-auto px-px pt-1 pb-2">
          <p className="mt-2 px-2 text-caption-1-semibold text-text-tertiary">分类</p>
          <div className="mt-1 flex flex-col gap-0.5">
            {groups.map((group) => {
              const selected = group.id === activeCategory
              return (
                <a
                  key={group.id}
                  href={`${base}/notes/${group.id}/`}
                  onClick={onNavigate}
                  aria-current={selected ? 'page' : undefined}
                  className={cx(
                    'flex w-full items-center justify-between overflow-hidden p-2',
                    ROW,
                    selected
                      ? 'bg-linear-to-b from-accent-500 to-accent-600 text-white shadow-nav-selected'
                      : 'text-text-secondary hover:bg-background-secondary-hover',
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <RiBookOpenLine
                      className={cx(
                        'size-5 shrink-0',
                        selected ? 'text-white' : 'text-foreground-icon-secondary',
                      )}
                      aria-hidden
                    />
                    <span className="truncate text-body-medium">{group.title}</span>
                  </span>
                  <Counter color={selected ? 'primary' : 'neutral'}>{group.count}</Counter>
                </a>
              )
            })}
          </div>
        </div>

        <div className="mt-1 flex items-center justify-between gap-2 border-t border-separator-border py-2">
          <span className="flex items-center gap-2 px-2 text-caption-1-medium text-text-secondary">
            <RiBookOpenLine className="size-4 text-foreground-icon-secondary" aria-hidden />
            共 {total} 篇
          </span>
          <ThemeToggle collapsed size="small" />
        </div>
      </div>
    </nav>
  )
}
