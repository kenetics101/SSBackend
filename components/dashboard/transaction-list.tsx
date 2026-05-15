"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { format } from "date-fns"
import { Trash2, Edit2, Check, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface Category {
  id: number
  name: string
  type: "income" | "expense"
  icon: string
  color: string
}

interface Transaction {
  id: number
  type: "income" | "expense"
  amount: string
  note: string | null
  date: string
  category: Category | null
}

interface TransactionListProps {
  transactions: Transaction[]
  onDelete: (id: number) => void
  onUpdate: (
    id: number,
    data: {
      type: "income" | "expense"
      amount: string
      category_id: string
      note: string
      date: string
    }
  ) => void
  categories: Category[]
}

export function TransactionList({
  transactions,
  onDelete,
  onUpdate,
  categories,
}: TransactionListProps) {
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editData, setEditData] = useState<{
    type: "income" | "expense"
    amount: string
    category_id: string
    note: string
    date: string
  } | null>(null)

  function handleStartEdit(transaction: Transaction) {
    setEditingId(transaction.id)
    setEditData({
      type: transaction.type,
      amount: transaction.amount,
      category_id: transaction.category?.id.toString() || "",
      note: transaction.note || "",
      date: transaction.date,
    })
  }

  function handleCancelEdit() {
    setEditingId(null)
    setEditData(null)
  }

  function handleSaveEdit() {
    if (editingId && editData) {
      onUpdate(editingId, editData)
      setEditingId(null)
      setEditData(null)
    }
  }

  if (transactions.length === 0) {
    return (
      <div className="py-8 text-center text-muted-foreground">
        No transactions yet. Add your first transaction to get started!
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {transactions.map((transaction) => (
        <div
          key={transaction.id}
          className="flex items-center justify-between rounded-lg border p-4"
        >
          {editingId === transaction.id && editData ? (
            // Edit Mode
            <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center">
              <Select
                value={editData.type}
                onValueChange={(value: "income" | "expense") =>
                  setEditData({ ...editData, type: value, category_id: "" })
                }
              >
                <SelectTrigger className="w-full sm:w-28">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="income">Income</SelectItem>
                  <SelectItem value="expense">Expense</SelectItem>
                </SelectContent>
              </Select>
              <Input
                type="number"
                value={editData.amount}
                onChange={(e) =>
                  setEditData({ ...editData, amount: e.target.value })
                }
                className="w-full sm:w-28"
              />
              <Select
                value={editData.category_id}
                onValueChange={(value) =>
                  setEditData({ ...editData, category_id: value })
                }
              >
                <SelectTrigger className="w-full sm:w-40">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  {categories
                    .filter((c) => c.type === editData.type)
                    .map((category) => (
                      <SelectItem
                        key={category.id}
                        value={category.id.toString()}
                      >
                        {category.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              <Input
                type="text"
                value={editData.note}
                onChange={(e) =>
                  setEditData({ ...editData, note: e.target.value })
                }
                placeholder="Note"
                className="w-full sm:flex-1"
              />
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" onClick={handleSaveEdit}>
                  <Check className="h-4 w-4 text-green-600" />
                </Button>
                <Button size="sm" variant="ghost" onClick={handleCancelEdit}>
                  <X className="h-4 w-4 text-red-600" />
                </Button>
              </div>
            </div>
          ) : (
            // View Mode
            <>
              <div className="flex items-center gap-4">
                <div
                  className={`rounded-full p-2 ${
                    transaction.type === "income"
                      ? "bg-green-100"
                      : "bg-red-100"
                  }`}
                >
                  <div
                    className={`h-2 w-2 rounded-full ${
                      transaction.type === "income"
                        ? "bg-green-600"
                        : "bg-red-600"
                    }`}
                  />
                </div>
                <div>
                  <p className="font-medium">
                    {transaction.category?.name || "Uncategorized"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {transaction.note || "No note"} •{" "}
                    {format(new Date(transaction.date), "MMM d, yyyy")}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`font-semibold ${
                    transaction.type === "income"
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  {transaction.type === "income" ? "+" : "-"}$
                  {parseFloat(transaction.amount).toFixed(2)}
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleStartEdit(transaction)}
                >
                  <Edit2 className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => onDelete(transaction.id)}
                >
                  <Trash2 className="h-4 w-4 text-red-600" />
                </Button>
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  )
}
