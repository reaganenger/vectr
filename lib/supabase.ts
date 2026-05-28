import { createClient } from '@supabase/supabase-js';
import type { Build, Component } from './types.js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// ─── Typed query helpers ──────────────────────────────────────────────────────

export async function getComponents(category?: Component['category']) {
  const query = supabase.from('components').select('*').order('brand');
  if (category) query.eq('category', category);
  const { data, error } = await query;
  if (error) throw error;
  return data as Component[];
}

export async function getBuildsByUser(userId: string) {
  const { data, error } = await supabase
    .from('builds')
    .select('*')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false });
  if (error) throw error;
  return data as Build[];
}

export async function saveBuild(
  build: Omit<Build, 'id' | 'created_at' | 'updated_at'>
): Promise<Build> {
  const { data, error } = await supabase
    .from('builds')
    .insert(build)
    .select()
    .single();
  if (error) throw error;
  return data as Build;
}

export async function updateBuild(
  id: string,
  updates: Partial<Omit<Build, 'id' | 'user_id' | 'created_at'>>
): Promise<Build> {
  const { data, error } = await supabase
    .from('builds')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as Build;
}
