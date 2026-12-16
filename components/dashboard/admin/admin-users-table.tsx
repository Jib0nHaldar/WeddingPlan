"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  CheckCircle2,
  Loader2,
  Search,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { AdminUser } from "@/lib/admin-data"
import { setAdminUserBlockedAction } from "@/lib/admin-actions"
import { cn } from "@/lib/utils"

function formatDate(value: string | null) {
  if (!value) return "—"
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(date)
}

export function AdminUsersTable({ users }: { users: AdminUser[] }) {
  const router = useRouter()
  const [query, setQuery] = React.useState("")
  const [role, setRole] = React.useState("all")
  const [accountStatus, setAccountStatus] = React.useState("all")
  const [pendingId, setPendingId] = React.useState<string | null>(null)
  const [feedback, setFeedback] = React.useState<string | null>(null)

  const filteredUsers = React.useMemo(() => {
    const search = query.trim().toLowerCase()

    return users.filter((user) => {
      const matchesSearch =
        !search ||
        user.name.toLowerCase().includes(search) ||
        user.email.toLowerCase().includes(search)
      const matchesRole = role === "all" || user.role === role
      const matchesStatus =
        accountStatus === "all" ||
        (accountStatus === "blocked" ? user.blocked : !user.blocked)

      return matchesSearch && matchesRole && matchesStatus
    })
  }, [accountStatus, query, role, users])

  async function toggleBlocked(user: AdminUser) {
    const nextBlocked = !user.blocked

    if (
      nextBlocked &&
      !window.confirm(
        `Block ${user.name}? Their current sessions will be revoked.`
      )
    ) {
      return
    }

    setPendingId(user.id)
    setFeedback(null)

    try {
      const result = await setAdminUserBlockedAction({
        userId: user.id,
        blocked: nextBlocked,
      })

      if (!result.ok) {
        setFeedback(result.error)
        return
      }

      setFeedback(`${user.name} was ${nextBlocked ? "blocked" : "unblocked"}.`)
      router.refresh()
    } catch {
      setFeedback("We couldn't update that user. Please try again.")
    } finally {
      setPendingId(null)
    }
  }

  return (
    <div>
      <div className="grid gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-[minmax(0,1fr)_11rem_11rem]">
        <label className="grid gap-1.5">
          <span className="text-xs font-medium">Search users</span>
          <span className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Name or email"
              className="h-9 rounded-xl pl-9"
              type="search"
            />
          </span>
        </label>
        <label className="grid gap-1.5">
          <span className="text-xs font-medium">Role</span>
          <select
            value={role}
            onChange={(event) => setRole(event.target.value)}
            className="h-9 rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="all">All roles</option>
            <option value="customer">Customers</option>
            <option value="vendor">Vendors</option>
            <option value="admin">Admins</option>
          </select>
        </label>
        <label className="grid gap-1.5">
          <span className="text-xs font-medium">Account status</span>
          <select
            value={accountStatus}
            onChange={(event) => setAccountStatus(event.target.value)}
            className="h-9 rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="all">All accounts</option>
            <option value="active">Active</option>
            <option value="blocked">Blocked</option>
          </select>
        </label>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 text-xs text-muted-foreground">
        <span aria-live="polite">
          {filteredUsers.length} {filteredUsers.length === 1 ? "user" : "users"}
        </span>
        {feedback ? <span role="status">{feedback}</span> : null}
      </div>

      <div className="mt-3 overflow-x-auto rounded-2xl border border-border/70 bg-card">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-border/70 bg-muted/40 text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">User</th>
              <th className="px-4 py-3 font-medium">Role</th>
              <th className="px-4 py-3 font-medium">Joined</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Details</th>
              <th className="px-4 py-3 text-right font-medium">Access</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {filteredUsers.map((user) => (
              <tr key={user.id} className="align-top">
                <td className="max-w-64 px-4 py-3.5">
                  <p className="truncate font-medium">{user.name}</p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {user.email}
                  </p>
                </td>
                <td className="px-4 py-3.5 capitalize">{user.role}</td>
                <td className="px-4 py-3.5 text-xs whitespace-nowrap text-muted-foreground">
                  {formatDate(user.createdAt)}
                </td>
                <td className="px-4 py-3.5">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium",
                      user.blocked
                        ? "bg-destructive/10 text-destructive"
                        : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                    )}
                  >
                    {user.blocked ? "Blocked" : "Active"}
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  <details className="text-xs">
                    <summary className="cursor-pointer font-medium text-brand outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring">
                      View details
                    </summary>
                    <div className="mt-2 grid gap-1 text-muted-foreground">
                      <span>User ID: {user.id}</span>
                      <span>
                        Email verified: {user.emailVerified ? "Yes" : "No"}
                      </span>
                      {user.phone ? <span>Phone: {user.phone}</span> : null}
                      {user.city ? <span>City: {user.city}</span> : null}
                      {user.businessName ? (
                        <span>Business: {user.businessName}</span>
                      ) : null}
                    </div>
                  </details>
                </td>
                <td className="px-4 py-3.5 text-right">
                  {user.role === "admin" ? (
                    <span className="text-xs text-muted-foreground">
                      Admin account
                    </span>
                  ) : (
                    <Button
                      type="button"
                      size="sm"
                      variant={user.blocked ? "outline" : "destructive"}
                      disabled={pendingId !== null}
                      onClick={() => void toggleBlocked(user)}
                      className="rounded-full"
                    >
                      {pendingId === user.id ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : user.blocked ? (
                        <ShieldCheck className="size-3.5" />
                      ) : (
                        <ShieldAlert className="size-3.5" />
                      )}
                      {user.blocked ? "Unblock" : "Block"}
                    </Button>
                  )}
                </td>
              </tr>
            ))}
            {filteredUsers.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-12 text-center text-sm text-muted-foreground"
                >
                  No users match your search and filters.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
        <CheckCircle2 className="size-3.5" /> Blocking revokes current sessions
        and prevents new ones.
      </p>
    </div>
  )
}
