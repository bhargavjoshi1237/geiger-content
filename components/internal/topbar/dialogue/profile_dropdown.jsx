"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel, 
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@geiger/ui/dropdown-menu";
import { ToggleGroup, ToggleGroupItem } from "@geiger/ui/toggle-group";
import { useTheme } from "next-themes";
import { Avatar, AvatarFallback, AvatarImage } from "@geiger/ui/avatar";
import {
  CircleUserRound,
  Settings,
  Wallet,
  LogOut,
  Moon,
  Sun,
  UsersRound,
  LifeBuoy,
  MessageCircle,
  ShieldCheck,
  BookMarked,
  ExternalLink,
} from "lucide-react";
import { getUser, invalidateUserCache } from "@/lib/supabase/user";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@geiger/ui/button";
import { useOptionalProject } from "@/context/project-context";
import { openPath } from "@/lib/workspace/navigate";
import { tabToSlug } from "@/lib/workspace/tabs";
import { isPlaygroundActive } from "@/lib/playground/mode";

const itemBaseStyle =
  "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm cursor-default transition-colors outline-none";

const itemHoverStyle =
  "text-muted-foreground hover:bg-surface-hover focus:bg-surface-hover hover:text-foreground focus:text-foreground";

// `user` lets a caller that already resolved the session (the landing Header) skip the fetch.
export function ProfileDropdown({ children, user: knownUser = null }) {
  const [fetchedUser, setFetchedUser] = useState(null);
  const user = knownUser || fetchedUser;
  const { theme, setTheme } = useTheme();
  const project = useOptionalProject()?.project ?? null;
  const router = useRouter();

  useEffect(() => {
    if (knownUser) return;
    getUser().then((u) => {
      if (u) setFetchedUser(u);
    });
  }, [knownUser]);

  // The playground's visitor has no uploaded photo; skip the storage request.
  const pfpUrl = user?.id && !isPlaygroundActive()
    ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/pfp/${user.id}/latest.jpg`
    : null;

  const displayName = user?.name || "User";
  const displayEmail = user?.email || "user@email.com";
  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "U";

  // Account surfaces belong to geiger-dash (plain anchors leave Content's basePath); Settings/Security are project tabs.
  const settingsHref = project?.id ? `/project/${project.id}/${tabToSlug("General")}` : "";
  const securityHref = project?.id ? `/project/${project.id}/${tabToSlug("Security")}` : "";

  // The session is the suite-wide dash cookie, so signing out here signs out everywhere; dash owns /login.
  const handleSignOut = async () => {
    try {
      await createClient().auth.signOut();
    } catch (e) {
      console.error("[profile] sign out", e);
    } finally {
      invalidateUserCache();
      window.location.href = "/login";
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {children || (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="w-8 h-8 p-0 rounded-full border border-border hover:border-border-strong overflow-hidden ml-1 transition-colors"
          >
            <Avatar className="size-full">
              {pfpUrl && (
                <AvatarImage
                  src={pfpUrl}
                  alt={displayName}
                  className="object-cover"
                />
              )}
              <AvatarFallback className="bg-surface-card text-muted-foreground text-[10px] font-semibold border-0">
                {initials}
              </AvatarFallback>
            </Avatar>
          </Button>
        )}
      </DropdownMenuTrigger>

      <DropdownMenuContent
        className="w-72 overflow-hidden rounded-xl border border-border bg-background p-0 text-foreground shadow-xl"
        sideOffset={8}
        align="end"
      >
        <div className="p-4 pb-3">
          <DropdownMenuLabel className="p-0">
            <div className="flex items-center gap-3">
              <Avatar className="size-10 border border-border">
                {pfpUrl && (
                  <AvatarImage
                    src={pfpUrl}
                    alt={displayName}
                    className="object-cover"
                  />
                )}
                <AvatarFallback className="bg-surface-card text-muted-foreground text-xs font-semibold border-0">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col min-w-0 flex-1">
                <span className="text-sm font-semibold text-foreground truncate">
                  {displayName}
                </span>
                <span className="text-xs text-muted-foreground truncate">
                  {displayEmail}
                </span>
              </div>
            </div>
          </DropdownMenuLabel>
        </div>

        <DropdownMenuSeparator className="mx-0 bg-surface-hover" />

        <div className="p-1.5">
          <DropdownMenuGroup>
            <DropdownMenuItem asChild className={`${itemBaseStyle} ${itemHoverStyle}`}>
              <a href="/profile">
                <CircleUserRound className="size-4 text-muted-foreground" />
                <span>Profile</span>
              </a>
            </DropdownMenuItem>

            <DropdownMenuItem asChild className={`${itemBaseStyle} ${itemHoverStyle}`}>
              <a href="/org">
                <UsersRound className="size-4 text-muted-foreground" />
                <span>Organization Settings</span>
              </a>
            </DropdownMenuItem>

            <DropdownMenuItem asChild className={`${itemBaseStyle} ${itemHoverStyle}`}>
              <a href="/billing">
                <Wallet className="size-4 text-muted-foreground" />
                <span>Billing &amp; Plans</span>
              </a>
            </DropdownMenuItem>
          </DropdownMenuGroup>

          <DropdownMenuSeparator className="my-1 bg-surface-hover" />

          <DropdownMenuGroup>
            <DropdownMenuItem className="hover:bg-transparent focus:bg-transparent p-2 cursor-default">
              <ToggleGroup
                type="single"
                value={theme}
                onValueChange={(value) => { if (value) setTheme(value); }}
                className="flex w-full items-center justify-evenly rounded-lg border border-border bg-surface-subtle p-0.5"
              >
                <ToggleGroupItem
                  value="light"
                  aria-label="Light theme"
                  className="h-7 flex-1 justify-center gap-1.5 rounded-md px-3 text-xs text-muted-foreground hover:bg-surface-hover dark:hover:bg-surface-card hover:text-foreground data-[state=on]:bg-surface-active data-[state=on]:text-foreground"
                >
                  <Sun className="size-3.5" />
                </ToggleGroupItem>
                <ToggleGroupItem
                  value="dark"
                  aria-label="Dark theme"
                  className="h-7 flex-1 justify-center gap-1.5 rounded-md px-3 text-xs text-muted-foreground hover:bg-surface-hover dark:hover:bg-surface-card hover:text-foreground data-[state=on]:bg-surface-active data-[state=on]:text-foreground"
                >
                  <Moon className="size-3.5" />
                </ToggleGroupItem>
              </ToggleGroup>
            </DropdownMenuItem>

            {/* Project-scoped tabs — nothing to point at without an open project. */}
            {project?.id ? (
              <>
                <DropdownMenuItem onSelect={() => openPath(router, settingsHref)} className={`${itemBaseStyle} ${itemHoverStyle}`}>
                  <Settings className="size-4 text-muted-foreground" />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => openPath(router, securityHref)} className={`${itemBaseStyle} ${itemHoverStyle}`}>
                  <ShieldCheck className="size-4 text-muted-foreground" />
                  <span>Security</span>
                </DropdownMenuItem>
              </>
            ) : null}
          </DropdownMenuGroup>

          <DropdownMenuSeparator className="my-1 bg-surface-hover" />

          <DropdownMenuGroup>
            <DropdownMenuItem asChild className={`${itemBaseStyle} ${itemHoverStyle}`}>
              <a href="/docs">
                <BookMarked className="size-4 text-muted-foreground" />
                <span>Documentation</span>
                <ExternalLink className="size-3 ml-auto text-text-secondary" />
              </a>
            </DropdownMenuItem>

            <DropdownMenuItem asChild className={`${itemBaseStyle} ${itemHoverStyle}`}>
              <a href="mailto:feedback@geiger.studio">
                <MessageCircle className="size-4 text-muted-foreground" />
                <span>Send Feedback</span>
              </a>
            </DropdownMenuItem>

            <DropdownMenuItem asChild className={`${itemBaseStyle} ${itemHoverStyle}`}>
              <a href="mailto:help@geiger.studio">
                <LifeBuoy className="size-4 text-muted-foreground" />
                <span>Help &amp; Support</span>
              </a>
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={handleSignOut}
              className={`${itemBaseStyle} text-muted-foreground hover:bg-red-500/10 focus:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400 focus:text-red-600 dark:focus:text-red-400 group`}
            >
              <LogOut className="size-4 group-hover:text-red-600 dark:group-hover:text-red-400 group-focus:text-red-600 dark:group-focus:text-red-400" />
              <span>Sign out</span>
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </div>

        <div className="border-t border-border px-4 py-2.5">
          <div className="flex items-center justify-between text-[11px] text-text-secondary">
            <span>Content v1.0.0</span>
            <span className="flex items-center gap-1">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              Online
            </span>
          </div>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
