import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import ProjectClient from '@/components/ProjectClient'

export default async function ProjectPage({ params }: { params: { id: string } }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: project } = await supabase
    .from('projects')
    .select('*, tasks(*), project_members(*, profiles(display_name, avatar_url))')
    .eq('id', params.id)
    .order('sort_order', { referencedTable: 'tasks', ascending: true })
    .single()

  if (!project) notFound()

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  return (
    <ProjectClient
      initialProject={project}
      user={{ id: user.id, email: user.email || '', profile: profile || null }}
      isOwner={project.owner_id === user.id}
    />
  )
}
