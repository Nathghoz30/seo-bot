"use client";

import { useEffect, useState } from "react";
import { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { LogIn, LogOut, User as UserIcon } from "lucide-react";

export function AuthButton() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    // Get initial session
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      setLoading(false);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  // Don't render if Supabase is not configured
  if (!supabase) return null;

  if (loading) {
    return (
      <Button variant="ghost" size="sm" disabled className="h-9">
        <UserIcon className="h-4 w-4" />
      </Button>
    );
  }

  if (user) {
    return (
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5">
          {user.user_metadata?.avatar_url ? (
            <img
              src={user.user_metadata.avatar_url}
              alt=""
              className="h-6 w-6 rounded-full"
            />
          ) : (
            <UserIcon className="h-4 w-4 text-muted-foreground" />
          )}
          <span className="text-sm hidden sm:inline max-w-[120px] truncate">
            {user.user_metadata?.full_name || user.email?.split("@")[0]}
          </span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => supabase.auth.signOut()}
          title="Se déconnecter"
        >
          <LogOut className="h-3.5 w-3.5" />
        </Button>
      </div>
    );
  }

  const handleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
  };

  return (
    <Button variant="outline" size="sm" className="h-9 gap-1.5" onClick={handleLogin}>
      <LogIn className="h-3.5 w-3.5" />
      <span className="hidden sm:inline">Connexion</span>
    </Button>
  );
}
