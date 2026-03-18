import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import BoardClient from '@/components/BoardClient'

export default async function BoardPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  // Load owned projects
  const { data: ownedProjects } = await supabase
    .from('projects')
    .select('*, tasks(*)')
    .eq('owner_id', user.id)
    .order('sort_order', { ascending: true })
    .order('created_at', { referencedTable: 'tasks', ascending: true })

  // Load shared projects user is a member of (but doesn't own)
  const { data: memberRows } = await supabase
    .from('project_members')
    .select('project_id')
    .eq('user_id', user.id)

  const memberProjectIds = (memberRows || []).map(r => r.project_id)

  let sharedProjects: any[] = []
  if (memberProjectIds.length > 0) {
    const { data } = await supabase
      .from('projects')
      .select('*, tasks(*)')
      .in('id', memberProjectIds)
      .neq('owner_id', user.id) // don't double-load owned projects
      .eq('is_shared', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { referencedTable: 'tasks', ascending: true })
    sharedProjects = data || []
  }

  const projects = [
    ...(ownedProjects || []),
    ...sharedProjects,
  ].sort((a, b) => a.sort_order - b.sort_order)

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  return (
    <BoardClient
      initialProjects={projects || []}
      user={{ id: user.id, email: user.email || '', profile: profile || null }}
    />
  )
}
