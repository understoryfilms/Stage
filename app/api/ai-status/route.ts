import Anthropic from '@anthropic-ai/sdk'
import { NextResponse } from 'next/server'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(request: Request) {
  try {
    const { name, subtype, category, status, tasks } = await request.json()
    const tod = new Date().toISOString().split('T')[0]
    const pending = (tasks || []).filter((t: any) => !t.completed)
    const overdue = pending.filter((t: any) => t.deadline && t.deadline < tod).length
    const sorted = [...pending].sort((a: any, b: any) => {
      const rank: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3 }
      return (rank[a.priority] ?? 2) - (rank[b.priority] ?? 2)
    })
    const top = sorted[0]

    const msg = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 50,
      messages: [{
        role: 'user',
        content: `Project: "${name}" (${subtype || category})\nStatus: ${status}\nOpen tasks: ${pending.length} (${overdue} overdue)\nTop task: ${top ? `"${top.text}"` : 'none'}\nToday: ${tod}\n\nWrite a SHORT status blurb (3-5 words). Make it feel alive.\nExamples: "Hiatus","Sprint: Cannes prep","Hot: budget deadline"\nReturn ONLY the blurb, nothing else.`,
      }],
    })

    const text = msg.content.filter(b => b.type === 'text').map(b => (b as any).text).join('').trim()
    return NextResponse.json({ status: text })
  } catch (e) {
    return NextResponse.json({ status: null }, { status: 500 })
  }
}
