import { createClient } from "@/lib/supabase";
import { AnalysisResult } from "@/types/seo";
import { AnalysisHistoryEntry } from "@/lib/history";

const MAX_ENTRIES = 50;

/**
 * Sauvegarde une analyse dans Supabase (utilisateur connecté)
 */
export async function saveToCloud(result: AnalysisResult): Promise<boolean> {
  const supabase = createClient();
  if (!supabase) return false;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return false;

  // Supprimer l'ancienne entrée pour cette URL (dédupliquer)
  await supabase
    .from("analyses")
    .delete()
    .eq("user_id", user.id)
    .eq("url", result.crawl.url);

  // Insérer la nouvelle analyse
  const { error } = await supabase.from("analyses").insert({
    user_id: user.id,
    url: result.crawl.url,
    score: result.score.overall,
    issues_count: result.score.issues.length,
    result: result as unknown as Record<string, unknown>,
    created_at: result.timestamp || new Date().toISOString(),
  });

  if (error) {
    console.warn("Failed to save to cloud:", error.message);
    return false;
  }

  // Limiter le nombre d'entrées
  const { data: allEntries } = await supabase
    .from("analyses")
    .select("id, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (allEntries && allEntries.length > MAX_ENTRIES) {
    const idsToDelete = allEntries.slice(MAX_ENTRIES).map((e) => e.id);
    await supabase.from("analyses").delete().in("id", idsToDelete);
  }

  return true;
}

/**
 * Récupère l'historique depuis Supabase
 */
export async function getCloudHistory(): Promise<AnalysisHistoryEntry[]> {
  const supabase = createClient();
  if (!supabase) return [];

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from("analyses")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(MAX_ENTRIES);

  if (error || !data) return [];

  return data.map((row) => ({
    id: row.id,
    url: row.url,
    score: row.score,
    issuesCount: row.issues_count,
    timestamp: row.created_at,
    result: row.result as unknown as AnalysisResult,
  }));
}

/**
 * Supprime une analyse de Supabase
 */
export async function deleteFromCloud(id: string): Promise<boolean> {
  const supabase = createClient();
  if (!supabase) return false;

  const { error } = await supabase.from("analyses").delete().eq("id", id);
  return !error;
}

/**
 * Vide tout l'historique cloud d'un utilisateur
 */
export async function clearCloudHistory(): Promise<boolean> {
  const supabase = createClient();
  if (!supabase) return false;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return false;

  const { error } = await supabase
    .from("analyses")
    .delete()
    .eq("user_id", user.id);
  return !error;
}
