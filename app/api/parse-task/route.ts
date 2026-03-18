import Anthropic from '@anthropic-ai/sdk'
import { NextResponse } from 'next/server'
import { AREAS } from '@/lib/types'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(request: Request) {
  try {
    const { text, projectName } = await request.json()
    const tod = new Date().toISOString().split('T')[0]

    const msg = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 200,
      messages: [{
        role: 'user',
        content: `Today: ${tod}. Parse this task for project "${projectName}": "${text}"\nReturn ONLY JSON (no markdown): {"cleanText":"...","area":"one of: ${AREAS.join(',')}","priority":"critical|high|medium|low","deadline":"YYYY-MM-DD or null","tags":["up to 2 tags"]}`,
      }],
    })

    const raw = msg.content
      .filter(b => b.type === 'text')
      .map(b => (b as any).text)
      .join('')
      .replace(/```json?|```/g, '')
      .trim()

    const parsed = JSON.parse(raw)
    return NextResponse.json(parsed)
  } catch {
    return NextResponse.json({
      cleanText: null, area: 'Administration',
      priority: 'medium', deadline: null, tags: [],
    })
  }
}
