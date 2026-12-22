"use client"

import * as React from "react"
import { useQuery } from "@tanstack/react-query"
import { Ban, Eye, ShieldCheck, Store } from "lucide-react"

import { AccountBadge, RoleBadge } from "@/components/admin/user-badges"
import { useAdminMutation } from "@/components/admin/useAdminMutation"
import { DataTable, type Column } from "@/components/dashboard/DataTable"
import { FilterBar } from "@/components/dashboard/FilterBar"
import { PersonCell } from "@/components/dashboard/PersonCell"
import { ConfirmIconAction } from "@/components/shared/ConfirmIconAction"
import { IconAction } from "@/components/shared/IconAction"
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
    { header: "User", primary: true, cell: (u) => <PersonCell image={u.image} name={u.name} detail={u.email} /> },
    { header: "Role", cell: (u) => <RoleBadge role={u.role} /> },
    { header: "Status", cell: (u) => <AccountBadge banned={u.isBanned} /> },
    { header: "Joined", cell: (u) => <span className="text-graphite-muted">{formatDate(u.createdAt)}</span> },
    {
      header: "Actions",
      cell: (u) => (
        <div className="flex items-center gap-1.5">
          <IconAction label="View user" icon={<Eye aria-hidden="true" />} href={`/dashboard/admin/users/${u.id}`} />
          {u.role === "user" ? (
            <ConfirmIconAction
              label="Make seller"
              icon={<Store aria-hidden="true" />}
              destructive={false}
              title={`Make ${u.name} a seller?`}
              description="They will become an approved seller immediately."
              pending={promote.isPending}
              onConfirm={async () => { await promote.mutateAsync(u.id) }}
            />
          ) : null}
          {u.role !== "admin" ? (
            <ConfirmIconAction
              label={u.isBanned ? "Unban user" : "Ban user"}
              icon={u.isBanned ? <ShieldCheck aria-hidden="true" /> : <Ban aria-hidden="true" />}
              tone={u.isBanned ? "accent" : "danger"}
              destructive={!u.isBanned}
              title={u.isBanned ? `Unban ${u.name}?` : `Ban ${u.name}?`}
              description={u.isBanned ? "They will be able to log in again." : "They will be signed out and blocked from the platform."}
              pending={ban.isPending}
              onConfirm={async () => { await ban.mutateAsync({ id: u.id, isBanned: !u.isBanned }) }}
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
