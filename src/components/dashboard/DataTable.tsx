"use client"

import type { ReactNode } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { TableSkeleton } from "@/components/dashboard/TableSkeleton"
import { EmptyState } from "@/components/shared/EmptyState"
import { ErrorState } from "@/components/shared/ErrorState"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { cn } from "@/lib/utils"
import type { PageMeta } from "@/types"

export interface Column<T> {
  header: string
  cell: (row: T) => ReactNode
  className?: string
  /** Shown without a label at the top of the card on phones. */
  primary?: boolean
}

interface DataTableProps<T> {
  columns: Column<T>[]
  rows: T[] | undefined
  rowKey: (row: T) => string
  isLoading?: boolean
  isError?: boolean
  onRetry?: () => void
  emptyTitle?: string
  emptyDescription?: string
  emptyAction?: ReactNode
  meta?: PageMeta
  onPageChange?: (page: number) => void
}

/** First, last and the pages around the current one; null marks a gap. */
function pageItems(page: number, total: number): (number | null)[] {
  const pages = Array.from({ length: total }, (_, index) => index + 1).filter(
    (n) => n === 1 || n === total || Math.abs(n - page) <= 1
  )
  return pages.flatMap((n, index) => (index > 0 && n - pages[index - 1] > 1 ? [null, n] : [n]))
}

export function Pager({ meta, onPageChange }: { meta?: PageMeta; onPageChange?: (page: number) => void }) {
  if (!meta || meta.totalPages <= 1 || !onPageChange) return null
  const { page, totalPages, total } = meta
  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-3 pt-5 text-sm">
      <p className="text-graphite-muted">
        Page {page} of {totalPages}, {total} in total
      </p>
      <div className="flex items-center gap-1.5">
        <Button variant="outline" size="icon" className="rounded-full shadow-none" aria-label="Previous page" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          <ChevronLeft aria-hidden="true" />
        </Button>
        {pageItems(page, totalPages).map((n, index) =>
          n === null ? (
            <span key={`gap-${index}`} aria-hidden="true" className="px-1 text-graphite-muted max-sm:hidden">
              …
            </span>
          ) : (
            <Button
              key={n}
              variant={n === page ? "default" : "ghost"}
              size="icon"
              className="rounded-full tabular-nums shadow-none max-sm:hidden"
              aria-label={`Page ${n}`}
              aria-current={n === page ? "page" : undefined}
              onClick={() => onPageChange(n)}
            >
              {n}
            </Button>
          )
        )}
        <Button variant="outline" size="icon" className="rounded-full shadow-none" aria-label="Next page" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
          <ChevronRight aria-hidden="true" />
        </Button>
      </div>
    </nav>
  )
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  isLoading,
  isError,
  onRetry,
  emptyTitle = "No results",
  emptyDescription,
  emptyAction,
  meta,
  onPageChange,
}: DataTableProps<T>) {
  if (isLoading) return <TableSkeleton columns={columns.length} />
  if (isError) return <ErrorState onRetry={onRetry} />
  if (!rows || rows.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />
  }
  return (
    <div className="@container">
      {/* When the table area is narrow each row becomes a labelled card, so nothing scrolls sideways. */}
      <div className="overflow-hidden rounded-3xl border border-bone-300 bg-bone-50 shadow-brand">
        <Table className="@max-4xl:block">
          <TableHeader className="@max-4xl:hidden">
            <TableRow className="hover:bg-transparent">
              {columns.map((column) => (
                <TableHead key={column.header} className={cn("first:pl-6 last:pr-6", column.className)}>
                  {column.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody className="@max-4xl:block">
            {rows.map((row) => (
              <TableRow
                key={rowKey(row)}
                className="@max-4xl:grid @max-4xl:gap-x-10 @max-4xl:gap-y-2.5 @2xl:@max-4xl:grid-cols-2 @max-4xl:border-b-2 @max-4xl:border-dashed @max-4xl:border-bone-300 @max-4xl:p-4"
              >
                {columns.map((column) => (
                  <TableCell
                    key={column.header}
                    data-label={column.header}
                    className={cn(
                      "@4xl:h-20 @4xl:px-3 @4xl:first:pl-6 @4xl:last:pr-6",
                      "@max-4xl:flex @max-4xl:min-w-0 @max-4xl:items-center @max-4xl:justify-between @max-4xl:gap-4 @max-4xl:p-0 @max-4xl:whitespace-normal",
                      column.primary
                        ? "@max-4xl:justify-start @2xl:@max-4xl:col-span-2"
                        : "@max-4xl:before:shrink-0 @max-4xl:before:text-sm @max-4xl:before:text-graphite-muted @max-4xl:before:content-[attr(data-label)]",
                      column.className
                    )}
                  >
                    {column.cell(row)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <Pager meta={meta} onPageChange={onPageChange} />
    </div>
  )
}
