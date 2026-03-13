"use client";

import { useEffect, useState, useCallback } from "react";
import { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase";
import { AnalysisResult } from "@/types/seo";
import {
  getHistory as getLocalHistory,
  saveToHistory as saveToLocal,
  deleteFromHistory as deleteFromLocal,
  clearHistory as clearLocal,
  AnalysisHistoryEntry,
} from "@/lib/history";
import {
  getCloudHistory,
  saveToCloud,
  deleteFromCloud,
  clearCloudHistory,
} from "@/lib/supabase-history";

export function useHistory() {
  const [history, setHistory] = useState<AnalysisHistoryEntry[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Vérifier l'état auth
  useEffect(() => {
    const supabase = createClient();
    if (!supabase) {
      setHistory(getLocalHistory());
      setLoading(false);
      return;
    }

    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Charger l'historique selon l'état auth
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      if (user) {
        // Utilisateur connecté → charger depuis Supabase
        const cloudData = await getCloudHistory();
        if (cloudData.length > 0) {
          setHistory(cloudData);
        } else {
          // Pas encore d'historique cloud → migrer localStorage vers le cloud
          const localData = getLocalHistory();
          if (localData.length > 0) {
            // Sauvegarder chaque entrée locale dans le cloud
            for (const entry of localData) {
              await saveToCloud(entry.result);
            }
            const migrated = await getCloudHistory();
            setHistory(migrated.length > 0 ? migrated : localData);
          } else {
            setHistory([]);
          }
        }
      } else {
        // Non connecté → localStorage
        setHistory(getLocalHistory());
      }
      setLoading(false);
    };
    load();
  }, [user]);

  const save = useCallback(
    async (result: AnalysisResult) => {
      // Toujours sauvegarder en local
      saveToLocal(result);

      // Si connecté, aussi sauvegarder dans le cloud
      if (user) {
        await saveToCloud(result);
        const cloudData = await getCloudHistory();
        setHistory(cloudData);
      } else {
        setHistory(getLocalHistory());
      }
    },
    [user]
  );

  const remove = useCallback(
    async (id: string) => {
      if (user) {
        await deleteFromCloud(id);
        const cloudData = await getCloudHistory();
        setHistory(cloudData);
      }
      // Aussi supprimer en local
      deleteFromLocal(id);
      if (!user) {
        setHistory(getLocalHistory());
      }
    },
    [user]
  );

  const clear = useCallback(async () => {
    if (user) {
      await clearCloudHistory();
    }
    clearLocal();
    setHistory([]);
  }, [user]);

  return { history, loading, user, save, remove, clear };
}
