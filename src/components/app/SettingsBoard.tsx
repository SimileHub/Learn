import { useRef, useState } from 'react'
import { RiDeleteBinLine, RiDownloadLine, RiUploadLine } from '@remixicon/react'
import { Button } from '@/components/base/buttons/button'
import { AlertDialog } from '@/components/base/modal/modal'
import { SegmentedControl, SegmentedControlItem } from '@/components/base/segmented-control/segmented-control'
import { toast } from '@/components/base/toast/toast'
import { ThemeToggle } from '@/components/application/theme/theme-toggle'
import { exportStudy, importStudy, resetStudy, setFontSize, setGoal, todayKey, useStudy } from '@/lib/study'

const GOAL_OPTIONS = [3, 5, 7]

function Row({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="text-body-medium text-text-primary">{label}</p>
        {hint && <p className="mt-0.5 text-caption-1-regular text-text-tertiary">{hint}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}

/** 设置页：外观、学习目标、数据备份。全部读写都走 study.ts。 */
export function SettingsBoard() {
  const state = useStudy()
  const fileRef = useRef<HTMLInputElement>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)

  function exportData() {
    const blob = new Blob([exportStudy()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `learn-study-${todayKey()}.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    toast.success('已导出学习数据')
  }

  async function importData(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      importStudy(await file.text())
      toast.success('导入成功', { description: '打卡、已读、计划和任务都已恢复。' })
    } catch (error) {
      toast.error('导入失败', { description: error instanceof Error ? error.message : '文件格式不正确' })
    }
  }

  function reset() {
    resetStudy()
    toast.success('已清空全部学习数据')
  }

  return (
    <div className="max-w-3xl space-y-4">
      <section className="rounded-3xl bg-background-secondary-default p-5">
        <h2 className="text-title-3-semibold text-text-primary">外观</h2>
        <div className="mt-4 divide-y divide-separator-border">
          <Row label="主题" hint="浅色或深色，切换时从点击位置展开。">
            <ThemeToggle appearance="segmented" />
          </Row>
          <Row label="阅读字号" hint="只影响文章正文，不影响界面文字。">
            <SegmentedControl
              aria-label="阅读字号"
              selectedKeys={[state.settings.fontSize]}
              onSelectionChange={(keys) => {
                const next = [...(keys as Set<string>)][0]
                if (next === 'sm' || next === 'md' || next === 'lg') setFontSize(next)
              }}
            >
              <SegmentedControlItem id="sm">小</SegmentedControlItem>
              <SegmentedControlItem id="md">标准</SegmentedControlItem>
              <SegmentedControlItem id="lg">大</SegmentedControlItem>
            </SegmentedControl>
          </Row>
        </div>
      </section>

      <section className="rounded-3xl bg-background-secondary-default p-5">
        <h2 className="text-title-3-semibold text-text-primary">学习目标</h2>
        <div className="mt-4">
          <Row label="每周打卡天数" hint="打卡页的本周进度按这个目标计算。">
            <SegmentedControl
              aria-label="每周目标天数"
              selectedKeys={[String(state.goal)]}
              onSelectionChange={(keys) => {
                const next = [...(keys as Set<string>)][0]
                if (next) setGoal(Number(next))
              }}
            >
              {GOAL_OPTIONS.map((option) => (
                <SegmentedControlItem key={option} id={String(option)}>
                  {option} 天
                </SegmentedControlItem>
              ))}
            </SegmentedControl>
          </Row>
        </div>
      </section>

      <section className="rounded-3xl bg-background-secondary-default p-5">
        <h2 className="text-title-3-semibold text-text-primary">数据</h2>
        <p className="mt-1 text-body-regular text-text-secondary">
          打卡、已读、今日计划和任务都只保存在这台设备的浏览器里。换设备或清理浏览器数据前，先导出一份备份。
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Button variant="secondary" leadingIcon={RiDownloadLine} onClick={exportData}>
            导出备份
          </Button>
          <Button variant="secondary" leadingIcon={RiUploadLine} onClick={() => fileRef.current?.click()}>
            导入备份
          </Button>
          <Button variant="ghost" leadingIcon={RiDeleteBinLine} onClick={() => setConfirmOpen(true)}>
            清空数据
          </Button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={importData} />
        </div>
      </section>

      <section className="rounded-3xl bg-background-secondary-default p-5">
        <h2 className="text-title-3-semibold text-text-primary">关于</h2>
        <p className="mt-1 text-body-regular text-text-secondary">
          内容来自仓库里的 Markdown 笔记（<code>content/分类/名字.md</code>），构建时生成静态页面；界面使用 BoardUI 组件。
        </p>
      </section>

      <AlertDialog
        isOpen={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="清空全部学习数据？"
        description="打卡记录、已读标记、今日计划和任务都会被删除，且无法恢复。建议先导出备份。"
        confirmLabel="清空"
        cancelLabel="取消"
        onConfirm={reset}
      />
    </div>
  )
}
