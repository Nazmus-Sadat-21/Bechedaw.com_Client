"use client"

import * as React from "react"
import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import { Badge } from "@/components/ui/badge"

import { useAdminMutation } from "@/components/admin/useAdminMutation"
import { DataTable, type Column } from "@/components/dashboard/DataTable"
import { FilterBar } from "@/components/dashboard/FilterBar"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"
import { buttonVariants } from "@/components/ui/button"
import { formatDate } from "@/lib/format"
import { adminService } from "@/services/admin"
import type { Role, User } from "@/types"

export function AdminUsers() {
  const [page, setPage] = React.useState(1)
  const [search, setSearch] = React.useState("")
  const [role, setRole] = React.useState("")

  const query = useQuery({
    queryKey: ["admin", "users", { page, search, role }],
    queryFn: () => adminService.getUsers({ page, limit: 10, search: search || undefined, role: (role || undefined) as Role | undefined }),
  })
  const ban = useAdminMutation(({ id, isBanned }: { id: string; isBanned: boolean }) => adminService.setBan(id, isBanned), "User updated")
  const promote = useAdminMutation((id: string) => adminService.promote(id), "User promoted to seller")

  const columns: Column<User>[] = [
    { header: "Name", cell: (u) => <span className="font-medium">{u.name}</span> },
    { header: "Email", cell: (u) => <span className="text-xs">{u.email}</span> },
    { header: "Role", cell: (u) => <Badge variant="secondary" className="capitalize">{u.role}</Badge> },
    { header: "Status", cell: (u) => (u.isBanned ? <Badge variant="destructive">Banned</Badge> : <Badge variant="success">Active</Badge>) },
    { header: "Joined", cell: (u) => <span className="whitespace-nowrap text-xs">{formatDate(u.createdAt)}</span> },
    {
      header: "Actions",
      cell: (u) => (
        <div className="flex flex-wrap gap-2">
          <Link href={`/dashboard/admin/users/${u.id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>View</Link>
          {u.role !== "admin" ? (
            <ConfirmDialog
              trigger={u.isBanned ? "Unban" : "Ban"}
              triggerSize="sm"
              destructive={!u.isBanned}
              title={u.isBanned ? `Unban ${u.name}?` : `Ban ${u.name}?`}
              description={u.isBanned ? "They will be able to log in again." : "They will be signed out and blocked from the platform."}
              confirmLabel={u.isBanned ? "Unban" : "Ban user"}
              pending={ban.isPending}
              onConfirm={async () => { await ban.mutateAsync({ id: u.id, isBanned: !u.isBanned }) }}
            />
          ) : null}
          {u.role === "user" ? (
            <ConfirmDialog
              trigger="Promote to Seller"
              triggerSize="sm"
              destructive={false}
              title={`Promote ${u.name} to seller?`}
              description="They will become an approved seller immediately."
              confirmLabel="Promote"
              pending={promote.isPending}
              onConfirm={async () => { await promote.mutateAsync(u.id) }}
            />
          ) : null}
        </div>
      ),
    },
  ]

  return (
    <div className="flex flex-col gap-4">
      <FilterBar
        search={search}
        onSearch={(v) => { setSearch(v); setPage(1) }}
        placeholder="Search by name or email"
        selects={[{
          key: "role", label: "Filter by role", value: role,
          onChange: (v) => { setRole(v); setPage(1) },
          options: [{ value: "", label: "All roles" }, { value: "user", label: "Users" }, { value: "seller", label: "Sellers" }, { value: "admin", label: "Admins" }],
        }]}
      />
      <DataTable columns={columns} rows={query.data?.data} rowKey={(u) => u.id} isLoading={query.isPending} isError={query.isError} onRetry={() => query.refetch()} emptyTitle="No users found" meta={query.data?.meta} onPageChange={setPage} />
    </div>
  )
}
