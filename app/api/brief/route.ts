import Anthropic from '@anthropic-ai/sdk'
import { NextResponse } from 'next/server'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(request: Request) {
  try {
    const { projects, userName } = await request.json()
    const tod = new Date().toISOString().split('T')[0]

    const pending = (projects as any[]).flatMap(p =>
      (p.tasks || [])
        .filter((t: any) => !t.completed)
        .map((t: any) => `[${p.name}] ${t.text} | ${t.priority}${t.deadline ? ` | due ${t.deadline}` : ''}`)
    )

    if (!pending.length) {
      return NextResponse.json({ brief: 'All clear — no open tasks right now.' })
    }

    const name = userName || 'there'
    const msg = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 400,
      system: `You are ${name}'s sharp executive assistant. Be direct and specific.`,
      messages: [{
        role: 'user',
        content: `Today: ${tod}.\nAll open tasks:\n${pending.join('\n')}\n\nFocused daily brief. Max 180 words.\n**Good morning, ${name}.**\n\n**Do today:**\n1. [task] — [why]\n2. [task] — [why]\n3. [task] — [why]\n\n**Defer:** [one]\n**Watch this week:** [one thing]\n\nBe specific and direct. No filler.`,
      }],
    })

    const brief = msg.content.filter(b => b.type === 'text').map(b => (b as any).text).join('').trim()
    return NextResponse.json({ brief })
  } catch {
    return NextResponse.json({ brief: 'Could not generate brief. Try again.' }, { status: 500 })
  }
}
