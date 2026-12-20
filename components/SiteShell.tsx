"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, X, Search, PanelLeftClose, PanelLeftOpen, Github, Linkedin } from "lucide-react";
import { Sidebar } from "./Sidebar";
import { SearchBar } from "./SearchBar";
import { ThemeToggle } from "./ThemeToggle";
import { ProgressProvider } from "./ProgressProvider";
import { terms } from "@/data/terms";

const SIDEBAR_KEY = "ai-decoded:sidebar-open";
const GITHUB_URL = "https://github.com/aakashWebs/ai-decoded";
const LINKEDIN_URL = "https://www.linkedin.com/in/aakash-yadav-845a29261/";

export function SiteShell({ children }: { children: React.ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SIDEBAR_KEY);
      if (saved === "false") setSidebarOpen(false);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleSidebar = () => {
    setSidebarOpen((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <ProgressProvider>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-surface"
      >
        Skip to content
      </a>

      <div className="flex min-h-screen flex-col bg-surface text-ink">
        <header className="sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setDrawerOpen((o) => !o)}
                aria-label={drawerOpen ? "Close navigation menu" : "Open navigation menu"}
                aria-expanded={drawerOpen}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface-card text-ink-muted hover:text-ink lg:hidden"
              >
                {drawerOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={toggleSidebar}
                aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
                aria-expanded={sidebarOpen}
                title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
                className="hidden h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface-card text-ink-muted transition-colors hover:border-line-strong hover:text-ink lg:inline-flex"
              >
                {sidebarOpen ? (
                  <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
              <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight text-ink">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 32 32"
                  className="h-7 w-7 shrink-0"
                  aria-hidden="true"
                >
                  <rect width="32" height="32" rx="7" fill="#18181b" />
                  <rect x="6" y="8" width="9" height="7" rx="2" fill="#3b82f6" />
                  <rect x="17" y="8" width="9" height="7" rx="2" fill="#8b5cf6" />
                  <rect x="6" y="17" width="9" height="7" rx="2" fill="#f97316" />
                  <rect x="17" y="17" width="9" height="7" rx="2" fill="#22c55e" />
                </svg>
                <span className="text-base">AI Decoded</span>
              </Link>
            </div>

            <div className="hidden max-w-sm flex-1 md:block">
              <SearchBar compact placeholder="Search AI terms..." />
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/search"
                aria-label="Search page"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface-card text-ink-muted hover:text-ink md:hidden"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/quizzes"
                className="hidden rounded-lg px-3 py-1.5 text-sm font-medium text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink sm:inline-flex"
              >
                Quizzes
              </Link>
              <Link
                href="/map"
                className="hidden rounded-lg px-3 py-1.5 text-sm font-medium text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink sm:inline-flex"
              >
                Map
              </Link>
              <Link
                href="/stack"
                className="hidden rounded-lg px-3 py-1.5 text-sm font-medium text-blue-600 transition-colors hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/50 sm:inline-flex"
              >
                Stack Wizard
              </Link>
              <Link
                href="/foundations"
                className="hidden rounded-lg px-3 py-1.5 text-sm font-medium text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink sm:inline-flex"
              >
                Browse
              </Link>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub repository"
                title="GitHub"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface-card text-ink-muted transition-colors hover:border-line-strong hover:text-ink"
              >
                <Github className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn profile"
                title="LinkedIn"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface-card text-ink-muted transition-colors hover:border-line-strong hover:text-ink"
              >
                <Linkedin className="h-4 w-4" aria-hidden="true" />
              </a>
              <ThemeToggle />
            </div>
          </div>
        </header>

        <div className="mx-auto flex w-full max-w-[1440px] flex-1">
          {/* Desktop collapsible sidebar */}
          <aside
            aria-hidden={!sidebarOpen}
            className={`sidebar-scroll sticky top-16 hidden h-[calc(100vh-4rem)] shrink-0 overflow-x-hidden bg-surface transition-all duration-200 lg:block ${
              sidebarOpen
                ? "visible w-64 overflow-y-auto border-r border-line opacity-100"
                : "invisible pointer-events-none w-0 overflow-hidden border-r-0 opacity-0"
            }`}
          >
            <div className="w-full min-w-[230px]">
              <Sidebar />
            </div>
          </aside>

          {/* Mobile sidebar drawer */}
          {drawerOpen && (
            <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation drawer">
              <div
                className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
                onClick={() => setDrawerOpen(false)}
              />
              <aside className="sidebar-scroll fixed bottom-0 left-0 top-0 z-10 w-72 overflow-y-auto overflow-x-hidden border-r border-line bg-surface shadow-xl">
                <div className="flex h-16 items-center justify-between border-b border-line px-4">
                  <span className="font-semibold text-ink">AI Decoded</span>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close menu"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line text-ink-muted hover:text-ink"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <Sidebar onNavigate={() => setDrawerOpen(false)} />
              </aside>
            </div>
          )}

          <main id="main-content" className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:px-12">
            {children}
          </main>
        </div>

        <footer className="border-t border-line bg-surface-card">
          <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-ink-subtle sm:flex-row sm:px-6">
            <p>
              AI Decoded — Visual AI reference for software engineers ({terms.length} terms, {terms.length * 3} diagrams).
            </p>
            <div className="flex items-center gap-4">
              <Link href="/quizzes" className="hover:text-ink">
                Quizzes
              </Link>
              <Link href="/map" className="hover:text-ink">
                Concept Map
              </Link>
              <Link href="/stack" className="hover:text-ink">
                Stack Wizard
              </Link>
              <Link href="/search" className="hover:text-ink">
                Search
              </Link>
              <Link href="/foundations" className="hover:text-ink">
                Foundations
              </Link>
              <Link href="/agents" className="hover:text-ink">
                Agents
              </Link>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub repository"
                className="inline-flex items-center gap-1 hover:text-ink"
              >
                <Github className="h-3.5 w-3.5" aria-hidden="true" />
                <span>GitHub</span>
              </a>
              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn profile"
                className="inline-flex items-center gap-1 hover:text-ink"
              >
                <Linkedin className="h-3.5 w-3.5" aria-hidden="true" />
                <span>LinkedIn</span>
              </a>
            </div>
          </div>
        </footer>
      </div>
    </ProgressProvider>
  );
}
