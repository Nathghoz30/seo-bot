"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { LogIn, LogOut, User as UserIcon } from "lucide-react";

const GOOGLE_CLIENT_ID =
  "81021060978-i58k4cr4dbrsqsrtmsjd44mat8glkjuv.apps.googleusercontent.com";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: Record<string, unknown>) => void;
          prompt: (callback?: (notification: { isNotDisplayed: () => boolean; isSkippedMoment: () => boolean }) => void) => void;
          renderButton: (parent: HTMLElement, config: Record<string, unknown>) => void;
          revoke: (hint: string, callback: () => void) => void;
          cancel: () => void;
        };
      };
    };
  }
}

export function AuthButton() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [gsiReady, setGsiReady] = useState(false);
  const supabase = createClient();
  const buttonRef = useRef<HTMLDivElement>(null);

  // Check if GSI script is loaded
  useEffect(() => {
    const check = () => {
      if (window.google?.accounts?.id) {
        setGsiReady(true);
        return;
      }
      // Retry every 200ms until loaded
      const interval = setInterval(() => {
        if (window.google?.accounts?.id) {
          setGsiReady(true);
          clearInterval(interval);
        }
      }, 200);
      // Stop checking after 10s
      setTimeout(() => clearInterval(interval), 10000);
    };
    check();
  }, []);

  // Handle Google credential response
  const handleCredentialResponse = useCallback(
    async (response: { credential: string }) => {
      if (!supabase) return;

      const { error } = await supabase.auth.signInWithIdToken({
        provider: "google",
        token: response.credential,
      });

      if (error) {
        console.error("Login error:", error.message);
      }
    },
    [supabase]
  );

  // Initialize Google Identity Services
  useEffect(() => {
    if (!gsiReady || !supabase || user) return;

    window.google!.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: handleCredentialResponse,
      auto_select: false,
      cancel_on_tap_outside: true,
      use_fedcm_for_prompt: false,
    });

    // Render the Google button in our hidden div
    if (buttonRef.current) {
      window.google!.accounts.id.renderButton(buttonRef.current, {
        type: "icon",
        size: "medium",
        shape: "circle",
      });
    }
  }, [gsiReady, supabase, user, handleCredentialResponse]);

  // Listen for auth state
  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      setLoading(false);
    });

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
          onClick={() => {
            // Revoke Google session too
            if (window.google?.accounts?.id && user.email) {
              window.google.accounts.id.revoke(user.email, () => {});
            }
            supabase.auth.signOut();
          }}
          title="Se déconnecter"
        >
          <LogOut className="h-3.5 w-3.5" />
        </Button>
      </div>
    );
  }

  const handleLogin = () => {
    if (!gsiReady) return;
    // Trigger the Google One Tap / popup
    window.google!.accounts.id.prompt((notification) => {
      if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
        // If One Tap doesn't show, click the hidden rendered button
        const googleBtn = buttonRef.current?.querySelector(
          'div[role="button"]'
        ) as HTMLElement | null;
        if (googleBtn) {
          googleBtn.click();
        }
      }
    });
  };

  return (
    <>
      {/* Off-screen Google button for fallback (must be rendered, not display:none) */}
      <div ref={buttonRef} className="absolute -left-[9999px] opacity-0" />
      <Button
        variant="outline"
        size="sm"
        className="h-9 gap-1.5"
        onClick={handleLogin}
        disabled={!gsiReady}
      >
        <LogIn className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Connexion</span>
      </Button>
    </>
  );
}
