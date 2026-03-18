export type Category = 'film' | 'business' | 'life' | 'health' | 'finance' | 'creative'
export type Priority = 'critical' | 'high' | 'medium' | 'low'
export type ProjectStatus =
  | 'development' | 'pre-production' | 'production' | 'post'
  | 'distribution' | 'festival' | 'active' | 'on-hold' | 'completed'
export type MemberRole = 'owner' | 'editor' | 'member'

export interface Task {
  id: string
  project_id: string
  text: string
  area: string
  priority: Priority
  completed: boolean
  deadline: string | null
  tags: string[]
  notes: string
  sort_order: number
  created_at: string
  updated_at: string
}

export interface Project {
  id: string
  owner_id: string
  name: string
  category: Category
  subtype: string | null
  status: ProjectStatus
  description: string | null
  ai_status: string | null
  sort_order: number
  is_shared: boolean
  created_at: string
  updated_at: string
  tasks?: Task[]
}

export interface ProjectMember {
  id: string
  project_id: string
  user_id: string
  role: MemberRole
  invited_by: string | null
  created_at: string
  profiles?: { display_name: string | null; avatar_url: string | null }
}

export interface Profile {
  id: string
  display_name: string | null
  avatar_url: string | null
}

export const CATS: Record<Category, {
  label: string; emoji: string
  card: string; text: string; accent: string; pill: string
}> = {
  film:     { label:'Film',     emoji:'🎬', card:'#d4e4f7', text:'#2a4a6b', accent:'#3d6fa0', pill:'#b5cfe8' },
  business: { label:'Business', emoji:'💼', card:'#d8f0e8', text:'#1e4d36', accent:'#2e7d52', pill:'#aedcc6' },
  life:     { label:'Life',     emoji:'🌿', card:'#fef3d4', text:'#5a3e10', accent:'#c47a1e', pill:'#f5d98a' },
  health:   { label:'Health',   emoji:'🧘', card:'#ead6f5', text:'#3e1a5a', accent:'#7e3faa', pill:'#d0a8e8' },
  finance:  { label:'Finance',  emoji:'📊', card:'#d6f0f0', text:'#1a4444', accent:'#2e8080', pill:'#9fd8d8' },
  creative: { label:'Creative', emoji:'🎨', card:'#fde0e0', text:'#5a1a1a', accent:'#b03030', pill:'#f5b0b0' },
}

export const STATUSES: Record<ProjectStatus, string> = {
  development: 'Development', 'pre-production': 'Pre-Production',
  production: 'Production', post: 'Post', distribution: 'Distribution',
  festival: 'Festival Circuit', active: 'Active', 'on-hold': 'On Hold', completed: 'Completed',
}

export const PRI: Record<Priority, { color: string; rank: number }> = {
  critical: { color:'#c0392b', rank:0 },
  high:     { color:'#d4851a', rank:1 },
  medium:   { color:'#6b7280', rank:2 },
  low:      { color:'#9ca3af', rank:3 },
}

export const AREAS = [
  'Budget','Casting','Accounting/Finance','Distribution','Legal/Contracts','Crew','Equipment',
  'Locations','Post-Production','Marketing/Festivals','Development','Administration',
  'Co-Production','Funding/Grants','Script/Story','Planning','Research','Communication','Health','Creative',
]
