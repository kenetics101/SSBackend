import { createClient } from "@/lib/supabase/server"
import { GoogleGenerativeAI } from "@google/generative-ai"
import { NextRequest, NextResponse } from "next/server"

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "")

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json(
      { error: "Gemini API key not configured" },
      { status: 500 }
    )
  }

  const body = await request.json()
  const { message, includeFinancialContext } = body

  if (!message) {
    return NextResponse.json(
      { error: "Message is required" },
      { status: 400 }
    )
  }

  try {
    let financialContext = ""
    
    if (includeFinancialContext) {
      // Get user's recent transactions for context
      const { data: transactions } = await supabase
        .from("transactions")
        .select(`
          *,
          category:categories(name, type)
        `)
        .eq("user_id", user.id)
        .order("date", { ascending: false })
        .limit(50)

      if (transactions && transactions.length > 0) {
        const totalIncome = transactions
          .filter(t => t.type === "income")
          .reduce((sum, t) => sum + parseFloat(t.amount), 0)
        
        const totalExpense = transactions
          .filter(t => t.type === "expense")
          .reduce((sum, t) => sum + parseFloat(t.amount), 0)

        const categoryBreakdown = transactions.reduce((acc, t) => {
          const categoryName = t.category?.name || "Uncategorized"
          if (!acc[categoryName]) {
            acc[categoryName] = { type: t.type, total: 0 }
          }
          acc[categoryName].total += parseFloat(t.amount)
          return acc
        }, {} as Record<string, { type: string; total: number }>)

        financialContext = `
User's Financial Context (last 50 transactions):
- Total Income: $${totalIncome.toFixed(2)}
- Total Expenses: $${totalExpense.toFixed(2)}
- Net Balance: $${(totalIncome - totalExpense).toFixed(2)}
- Category Breakdown: ${JSON.stringify(categoryBreakdown)}
- Number of transactions: ${transactions.length}
`
      }
    }

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })
    
    const systemPrompt = `You are SpendSmart AI, a helpful financial assistant. You help users with:
- Financial advice and budgeting tips
- Expense tracking insights
- Savings recommendations
- General money management questions

Be friendly, helpful, and provide actionable advice. Keep responses concise but informative.
${financialContext ? `\n${financialContext}` : ""}

User message: ${message}`

    const result = await model.generateContent(systemPrompt)
    const response = result.response.text()

    return NextResponse.json({ response })
  } catch (error) {
    console.error("Gemini API error:", error)
    return NextResponse.json(
      { error: "Failed to get AI response" },
      { status: 500 }
    )
  }
}
