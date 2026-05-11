import { createClient } from '@/lib/supabase/server'
import { HeroSettings } from './hero-settings'

async function getSettings() {
  const supabase = await createClient()
  const { data } = await supabase.from('site_settings').select('*')
  const settings: Record<string, string> = {}
  data?.forEach((row) => { settings[row.key] = row.value })
  return settings
}

export default async function SettingsPage() {
  const settings = await getSettings()
  return (
    <div>
      <h1 className="font-serif text-2xl lg:text-3xl font-bold text-foreground mb-8">Site Settings</h1>
      <HeroSettings settings={settings} />
    </div>
  )
}