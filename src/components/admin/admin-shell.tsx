"use client";

import { signOut } from "next-auth/react";
import Link from "next/link";
import { FileText, LayoutDashboard, LogOut, Plus } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type Props = {
  children: ReactNode;
  userName?: string | null;
  userEmail?: string | null;
};

export function AdminShell({ children, userName, userEmail }: Props) {
  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <div className="flex min-h-screen">
        <aside className="hidden w-56 shrink-0 flex-col border-r border-[var(--border)] bg-[var(--card)] md:flex">
          <div className="flex items-center gap-2 border-b border-[var(--border)] px-4 py-4">
            <FileText className="h-6 w-6 text-[var(--accent)]" aria-hidden />
            <div>
              <p className="text-sm font-semibold">SmartReviewing</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">CMS</p>
            </div>
          </div>
          <nav className="flex flex-1 flex-col gap-1 p-3 text-sm">
            <NavLink href="/admin">
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </NavLink>
            <NavLink href="/admin/reviews/new">
              <Plus className="h-4 w-4" />
              New review
            </NavLink>
          </nav>
          <div className="border-t border-[var(--border)] p-3 text-xs text-slate-600 dark:text-slate-400">
            <p className="truncate font-medium text-slate-800 dark:text-slate-200">{userName ?? "Editor"}</p>
            {userEmail ? <p className="truncate">{userEmail}</p> : null}
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/" })}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm font-medium text-slate-800 transition hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-800"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--card)] px-4 py-3 md:hidden">
            <Link href="/admin" className="font-semibold">
              CMS
            </Link>
            <div className="flex items-center gap-2">
              <Link
                href="/admin/reviews/new"
                className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-medium text-white"
              >
                New
              </Link>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs"
              >
                Out
              </button>
            </div>
          </header>
          <main className="flex-1 p-4 md:p-8">{children}</main>
        </div>
      </div>
    </div>
  );
}

function NavLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-2 rounded-lg px-3 py-2 font-medium text-slate-700 transition hover:bg-[var(--accent-muted)] hover:text-[var(--accent)]",
        "dark:text-slate-200 dark:hover:text-[var(--accent)]",
      )}
    >
      {children}
    </Link>
  );
}
