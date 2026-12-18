"use client"

import type { ReactNode } from "react"

import { TableSkeleton } from "@/components/dashboard/TableSkeleton"
import { EmptyState } from "@/components/shared/EmptyState"
import { ErrorState } from "@/components/shared/ErrorState"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { PageMeta } from "@/types"

export interface Column<T> {
  header: string
  cell: (row: T) => ReactNode
  className?: string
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

export function Pager({ meta, onPageChange }: { meta?: PageMeta; onPageChange?: (page: number) => void }) {
  if (!meta || meta.totalPages <= 1 || !onPageChange) return null
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 text-sm">
      <p className="font-mono text-xs text-graphite-muted">
        Page {meta.page} of {meta.totalPages} · {meta.total} total
      </p>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" disabled={meta.page <= 1} onClick={() => onPageChange(meta.page - 1)}>
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={meta.page >= meta.totalPages}
          onClick={() => onPageChange(meta.page + 1)}
        >
          Next
        </Button>
      </div>
    </div>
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
    <div>
      <div className="w-full overflow-x-auto rounded-xl border border-bone-300 bg-bone-50">
        <Table className="min-w-[640px]">
          <TableHeader>
            <TableRow>
              {columns.map((column) => (
                <TableHead key={column.header} className={column.className}>
                  {column.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={rowKey(row)}>
                {columns.map((column) => (
                  <TableCell key={column.header} className={column.className}>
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
