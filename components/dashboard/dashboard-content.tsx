"use client"

import { useState } from "react"
import useSWR from "swr"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TransactionList } from "./transaction-list"
import { AddTransactionDialog } from "./add-transaction-dialog"
import { AIChat } from "./ai-chat"
import { DashboardStats } from "./dashboard-stats"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { 
  LogOut, 
  Plus, 
  LayoutDashboard, 
  CreditCard, 
  MessageSquare,
  User
} from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

interface DashboardContentProps {
  user: {
    id: string
    email: string
    name: string
  }
}

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export function DashboardContent({ user }: DashboardContentProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const router = useRouter()

  const { data: transactions, mutate: mutateTransactions } = useSWR(
    "/api/transactions",
    fetcher
  )

  const { data: categories } = useSWR("/api/categories", fetcher)

  async function handleLogout() {
    setIsLoggingOut(true)
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/auth/login")
    router.refresh()
  }

  async function handleAddTransaction(data: {
    type: "income" | "expense"
    amount: string
    category_id: string
    note: string
    date: string
  }) {
    const res = await fetch("/api/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })

    if (res.ok) {
      mutateTransactions()
      setIsAddDialogOpen(false)
    }
  }

  async function handleDeleteTransaction(id: number) {
    const res = await fetch(`/api/transactions/${id}`, {
      method: "DELETE",
    })

    if (res.ok) {
      mutateTransactions()
    }
  }

  async function handleUpdateTransaction(
    id: number,
    data: {
      type: "income" | "expense"
      amount: string
      category_id: string
      note: string
      date: string
    }
  ) {
    const res = await fetch(`/api/transactions/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })

    if (res.ok) {
      mutateTransactions()
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
                <CreditCard className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">SpendSmart</h1>
                <p className="text-xs text-muted-foreground">Financial Manager</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-primary/10 text-primary">
                    {user.name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden text-sm font-medium md:inline">
                  {user.name}
                </span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                disabled={isLoggingOut}
              >
                <LogOut className="h-4 w-4" />
                <span className="ml-2 hidden md:inline">
                  {isLoggingOut ? "Logging out..." : "Logout"}
                </span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="dashboard" className="gap-2">
              <LayoutDashboard className="h-4 w-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </TabsTrigger>
            <TabsTrigger value="transactions" className="gap-2">
              <CreditCard className="h-4 w-4" />
              <span className="hidden sm:inline">Transactions</span>
            </TabsTrigger>
            <TabsTrigger value="ai-chat" className="gap-2">
              <MessageSquare className="h-4 w-4" />
              <span className="hidden sm:inline">AI Chat</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">Welcome back, {user.name}!</h2>
                <p className="text-muted-foreground">
                  {"Here's your financial overview"}
                </p>
              </div>
              <Button onClick={() => setIsAddDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Add Transaction
              </Button>
            </div>

            <DashboardStats transactions={transactions || []} />

            <Card>
              <CardHeader>
                <CardTitle>Recent Transactions</CardTitle>
                <CardDescription>Your latest financial activity</CardDescription>
              </CardHeader>
              <CardContent>
                <TransactionList
                  transactions={(transactions || []).slice(0, 5)}
                  onDelete={handleDeleteTransaction}
                  onUpdate={handleUpdateTransaction}
                  categories={categories || []}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="transactions" className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">Transactions</h2>
                <p className="text-muted-foreground">
                  Manage all your income and expenses
                </p>
              </div>
              <Button onClick={() => setIsAddDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Add Transaction
              </Button>
            </div>

            <Card>
              <CardContent className="pt-6">
                <TransactionList
                  transactions={transactions || []}
                  onDelete={handleDeleteTransaction}
                  onUpdate={handleUpdateTransaction}
                  categories={categories || []}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="ai-chat" className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold">AI Financial Assistant</h2>
              <p className="text-muted-foreground">
                Get personalized financial advice powered by Gemini AI
              </p>
            </div>

            <AIChat />
          </TabsContent>
        </Tabs>
      </main>

      <AddTransactionDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onSubmit={handleAddTransaction}
        categories={categories || []}
      />
    </div>
  )
}
