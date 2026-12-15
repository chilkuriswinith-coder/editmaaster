import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ChevronDown,
  Command,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { BRAND, PUBLIC_NAV_GROUPS, ROLES, SOFTWARE_TRACKS } from '@2bhk/shared';
import { ActionButton } from '../buttons/ActionButton';
import { useTheme } from '../../app/providers/ThemeProvider';
import { useAuth } from '../../app/providers/AuthProvider';

export function FloatingNavbar() {
  const { pathname } = useLocation();
  const { theme } = useTheme();
  const { user, isAuthenticated, logout } = useAuth();
  const [openGroupId, setOpenGroupId] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    setOpenGroupId(null);
    setMobileOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOpenGroupId(null);
        setSearchOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    const pageMatches = PUBLIC_NAV_GROUPS.flatMap((g) => g.items).filter(
      (item) =>
        !q ||
        item.label.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q)
    );
    const softwareMatches = SOFTWARE_TRACKS.filter(
      (s) =>
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.discipline.toLowerCase().includes(q)
    );
    return { pageMatches, softwareMatches };
  }, [query]);

  const activeGroup = PUBLIC_NAV_GROUPS.find((g) => g.id === openGroupId) ?? null;

  return (
    <>
      <header className="sticky top-0 z-40 px-4 pt-4 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-[1440px]">
          <nav
            aria-label="Primary Navigation"
            className="glass-panel-strong relative flex items-center justify-between gap-4 rounded-full px-4 py-2.5 sm:px-6"
          >
            {/* Brand Lockup */}
            <Link
              to="/"
              className="flex shrink-0 items-center gap-2.5 rounded-full py-1 pr-2 transition-opacity hover:opacity-90"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent font-display text-sm font-extrabold text-accentFg">
                2B
              </span>
              <div className="leading-none">
                <span
                  className="block whitespace-nowrap font-display text-[12px] font-extrabold uppercase tracking-tight text-ink sm:text-sm xl:text-base"
                >
                  {BRAND.name}
                </span>
                <span className="hidden whitespace-nowrap font-mono text-[9px] uppercase tracking-[0.22em] text-inkSubtle xl:block">
                  {BRAND.campaignTitle}
                </span>
              </div>
            </Link>

            {/* Desktop MegaMenu Triggers */}
            <div className="hidden items-center gap-0.5 lg:flex xl:gap-1">
              {PUBLIC_NAV_GROUPS.map((group) => {
                const isOpen = openGroupId === group.id;
                return (
                  <button
                    key={group.id}
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() =>
                      setOpenGroupId((prev) => (prev === group.id ? null : group.id))
                    }
                    className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-3 py-2 font-heading text-xs font-medium transition-colors xl:px-3.5 xl:text-sm ${
                      isOpen
                        ? 'bg-hoverSurface text-accent'
                        : 'text-inkMuted hover:bg-hoverSurface hover:text-ink'
                    }`}
                  >
                    <span>{group.label}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-accent' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>

            {/* Utility + Primary CTA */}
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Open global search"
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3 py-2 font-mono text-xs text-inkMuted transition-colors hover:bg-hoverSurface hover:text-ink"
                style={{ border: '1px solid var(--border-subtle)' }}
              >
                <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="hidden xl:inline">Search</span>
                <kbd className="hidden items-center gap-0.5 rounded bg-canvas px-1.5 py-0.5 text-[10px] text-inkSubtle sm:inline-flex">
                  <Command className="h-2.5 w-2.5" />K
                </kbd>
              </button>

              {isAuthenticated && user ? (
                <div className="hidden items-center gap-1.5 sm:flex">
                  <Link
                    to={
                      user.role === ROLES.OWNER_ADMIN
                        ? '/admin'
                        : user.role === ROLES.INSTRUCTOR
                          ? '/instructor'
                          : '/student'
                    }
                    className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 font-heading text-xs font-semibold text-ink transition-colors hover:bg-hoverSurface"
                    style={{ border: '1px solid var(--border-subtle)' }}
                  >
                    <LayoutDashboard className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                    <span>
                      {user.role === ROLES.OWNER_ADMIN
                        ? 'Owner Studio'
                        : user.role === ROLES.INSTRUCTOR
                          ? 'Instructor'
                          : 'Dashboard'}
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={logout}
                    aria-label="Sign out"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-inkMuted hover:bg-hoverSurface hover:text-ink"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="hidden shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 font-heading text-xs font-semibold text-inkMuted transition-colors hover:bg-hoverSurface hover:text-ink sm:inline-flex"
                >
                  <UserCheck className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                  <span>Sign In</span>
                </Link>
              )}

              <ActionButton
                to="/explore"
                size="sm"
                showArrow
                className="hidden lg:inline-flex"
              >
                Explore Courses
              </ActionButton>

              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-expanded={mobileOpen}
                aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ink hover:bg-hoverSurface lg:hidden"
                style={{ border: '1px solid var(--border-subtle)' }}
              >
                {mobileOpen ? (
                  <X className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Menu className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </nav>

          {/* Desktop Expanding MegaMenu Panel */}
          {activeGroup && (
            <div
              className="glass-panel-strong mt-2 hidden rounded-card p-6 lg:block"
              role="region"
              aria-label={`${activeGroup.label} menu`}
            >
              <div className="grid grid-cols-12 gap-6">
                <div className="col-span-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {activeGroup.items.map((item) => (
                    <Link
                      key={item.href}
                      to={item.href}
                      className="group flex flex-col justify-between rounded-xl p-4 transition-colors hover:bg-hoverSurface"
                      style={{ border: '1px solid var(--border-subtle)' }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-heading text-sm font-bold text-ink group-hover:text-accent">
                          {item.label}
                        </span>
                        {item.badge && (
                          <span className="rounded-full bg-accent px-2 py-0.5 font-mono text-[9px] font-bold text-accentFg">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      {item.description && (
                        <p className="mt-1.5 text-xs text-inkSubtle">
                          {item.description}
                        </p>
                      )}
                    </Link>
                  ))}
                </div>

                <div
                  className="col-span-5 flex flex-col justify-between rounded-xl p-5"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div>
                    <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Active Universe Theme</span>
                    </div>
                    <p className="mt-2 font-heading text-base font-bold text-ink">
                      {theme.name}
                    </p>
                    <p className="mt-1 text-xs text-inkMuted">{theme.mood}</p>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {SOFTWARE_TRACKS.slice(0, 4).map((sw) => (
                      <Link
                        key={sw.slug}
                        to={`/software/${sw.slug}`}
                        className="rounded-full px-2.5 py-1 font-mono text-[10px] text-inkMuted transition-colors hover:text-accent"
                        style={{ border: '1px solid var(--border-subtle)' }}
                      >
                        {sw.shortCode} · {sw.name.replace('Adobe ', '')}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Mobile Drawer */}
          {mobileOpen && (
            <div className="glass-panel-strong mt-2 max-h-[80vh] overflow-y-auto rounded-card p-5 lg:hidden">
              <div className="space-y-5">
                {PUBLIC_NAV_GROUPS.map((group) => (
                  <div key={group.id}>
                    <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-accent">
                      {group.label}
                    </p>
                    <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {group.items.map((item) => (
                        <Link
                          key={item.href}
                          to={item.href}
                          className="rounded-xl p-3 text-sm font-heading font-semibold text-ink hover:bg-hoverSurface"
                          style={{ border: '1px solid var(--border-subtle)' }}
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
                <div className="flex flex-col gap-2 pt-2 sm:flex-row">
                  <ActionButton to="/explore" className="w-full" showArrow>
                    Explore Courses
                  </ActionButton>
                  {isAuthenticated && user ? (
                    <>
                      <ActionButton
                        to={
                          user.role === ROLES.OWNER_ADMIN
                            ? '/admin'
                            : user.role === ROLES.INSTRUCTOR
                              ? '/instructor'
                              : '/student'
                        }
                        variant="outline"
                        className="w-full"
                      >
                        {user.role === ROLES.OWNER_ADMIN
                          ? 'Owner Control'
                          : user.role === ROLES.INSTRUCTOR
                            ? 'Instructor Desk'
                            : 'Student Dashboard'}
                      </ActionButton>
                      <ActionButton variant="glass" onClick={logout} className="w-full">
                        Sign Out
                      </ActionButton>
                    </>
                  ) : (
                    <ActionButton to="/login" variant="outline" className="w-full">
                      Sign In
                    </ActionButton>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Global Search Spotlight Overlay */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 p-4 pt-20 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Search THE 2BHK VERSE"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="glass-panel-strong w-full max-w-2xl overflow-hidden rounded-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="flex items-center gap-3 px-4 py-3.5"
              style={{ borderBottom: '1px solid var(--border-subtle)' }}
            >
              <Search className="h-4 w-4 text-accent" aria-hidden="true" />
              <input
                autoFocus
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search software tracks, pages, challenges, or workspaces..."
                className="w-full bg-transparent text-sm text-ink placeholder:text-inkSubtle focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="rounded-md px-2 py-1 font-mono text-[10px] text-inkSubtle hover:text-ink"
                style={{ border: '1px solid var(--border-subtle)' }}
              >
                ESC
              </button>
            </div>

            <div className="max-h-96 space-y-5 overflow-y-auto p-4">
              {searchResults.pageMatches.length === 0 &&
              searchResults.softwareMatches.length === 0 ? (
                <p className="py-6 text-center font-mono text-xs text-inkSubtle">
                  No matching destinations or software tracks found for &ldquo;{query}&rdquo;.
                </p>
              ) : (
                <>
                  {searchResults.pageMatches.length > 0 && (
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-inkSubtle">
                        Platform Destinations
                      </p>
                      <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                        {searchResults.pageMatches.map((item) => (
                          <Link
                            key={item.href}
                            to={item.href}
                            className="rounded-lg px-3 py-2 text-sm text-ink hover:bg-hoverSurface hover:text-accent"
                          >
                            {item.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.softwareMatches.length > 0 && (
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-inkSubtle">
                        Software Categories
                      </p>
                      <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                        {searchResults.softwareMatches.map((sw) => (
                          <Link
                            key={sw.slug}
                            to={`/software/${sw.slug}`}
                            className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-ink hover:bg-hoverSurface"
                          >
                            <span>{sw.name}</span>
                            <span className="font-mono text-[10px] text-accent">
                              {sw.shortCode}
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
