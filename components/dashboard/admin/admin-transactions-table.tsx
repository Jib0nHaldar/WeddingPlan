"use client"

import * as React from "react"
import { ReceiptText, Search } from "lucide-react"

import { Input } from "@/components/ui/input"
import type { AdminTransaction } from "@/types/admin"
import { formatCurrency, formatShortDate } from "@/lib/format"
import { cn } from "@/lib/utils"

const statusStyles: Record<string, string> = {
  paid: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  pending: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  failed: "bg-destructive/10 text-destructive",
  cancelled: "bg-muted text-muted-foreground",
}

function formatStatus(status: string) {
  return status.charAt(0).toUpperCase() + status.slice(1)
}

export function AdminTransactionsTable({
  transactions,
}: {
  transactions: AdminTransaction[]
}) {
  const [query, setQuery] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState("all")

  const statuses = React.useMemo(
    () => Array.from(new Set(transactions.map((item) => item.status))).sort(),
    [transactions]
  )

  const filteredTransactions = React.useMemo(() => {
    const search = query.trim().toLowerCase()

    return transactions.filter((transaction) => {
      const matchesSearch =
        !search ||
        transaction.vendorName.toLowerCase().includes(search) ||
        transaction.vendorEmail.toLowerCase().includes(search) ||
        (transaction.stripeSessionId ?? "").toLowerCase().includes(search) ||
        (transaction.stripeSubscriptionId ?? "").toLowerCase().includes(search)
      const matchesStatus =
        statusFilter === "all" || transaction.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [query, statusFilter, transactions])

  if (transactions.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card/70 px-6 py-12 text-center">
        <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-brand-soft text-brand-soft-foreground">
          <ReceiptText className="size-5" />
        </span>
        <p className="mt-4 font-serif text-lg font-semibold text-foreground">
          No transactions yet
        </p>
        <p className="mx-auto mt-1.5 max-w-md text-sm leading-6 text-muted-foreground">
          Premium subscription payments recorded by the Stripe webhook will
          appear here.
        </p>
      </div>
    )
  }

  return (
    <div>
      <div className="grid gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-[minmax(0,1fr)_12rem]">
        <label className="grid gap-1.5">
          <span className="text-xs font-medium">Search transactions</span>
          <span className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Vendor, email, or Stripe ID"
              type="search"
              className="h-9 rounded-xl pl-9"
            />
          </span>
        </label>
        <label className="grid gap-1.5">
          <span className="text-xs font-medium">Payment status</span>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="h-9 rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="all">All statuses</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {formatStatus(status)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 text-xs text-muted-foreground">
        <span aria-live="polite">
          {filteredTransactions.length} of {transactions.length} transactions
        </span>
        <span>Read-only payment records</span>
      </div>

      <div className="mt-3 overflow-x-auto rounded-2xl border border-border/70 bg-card">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="border-b border-border/70 bg-muted/40 text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Vendor</th>
              <th className="px-4 py-3 font-medium">Plan</th>
              <th className="px-4 py-3 font-medium">Amount</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Stripe references</th>
              <th className="px-4 py-3 font-medium">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {filteredTransactions.map((transaction) => (
              <tr key={transaction.id} className="align-top">
                <td className="max-w-64 px-4 py-3.5">
                  <p className="truncate font-medium">
                    {transaction.vendorName}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {transaction.vendorEmail || "No email on file"}
                  </p>
                </td>
                <td className="px-4 py-3.5 text-xs capitalize">
                  {transaction.plan}
                </td>
                <td className="px-4 py-3.5 font-medium tabular-nums">
                  {formatCurrency(transaction.amount)}{" "}
                  <span className="text-xs font-normal text-muted-foreground uppercase">
                    {transaction.currency}
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  <span
                    className={cn(
                      "inline-flex rounded-full px-2.5 py-1 text-xs font-medium",
                      statusStyles[transaction.status] ??
                        "bg-muted text-muted-foreground"
                    )}
                  >
                    {formatStatus(transaction.status)}
                  </span>
                </td>
                <td className="max-w-64 px-4 py-3.5 text-xs text-muted-foreground">
                  <p className="truncate" title={transaction.stripeSessionId ?? ""}>
                    Session: {transaction.stripeSessionId ?? "—"}
                  </p>
                  <p
                    className="mt-1 truncate"
                    title={transaction.stripeSubscriptionId ?? ""}
                  >
                    Subscription: {transaction.stripeSubscriptionId ?? "—"}
                  </p>
                </td>
                <td className="px-4 py-3.5 text-xs whitespace-nowrap text-muted-foreground">
                  {formatShortDate(transaction.createdAt)}
                </td>
              </tr>
            ))}
            {filteredTransactions.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-12 text-center text-sm text-muted-foreground"
                >
                  No transactions match your search and filters.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  )
}
