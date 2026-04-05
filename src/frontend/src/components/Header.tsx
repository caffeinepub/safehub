import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useRouterState } from "@tanstack/react-router";
import { Bell, ChevronDown, LogOut, Search, Shield, User } from "lucide-react";
import { useState } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetCallerUserProfile, useIsAdmin } from "../hooks/useQueries";
import { avatarColor, getInitials, truncatePrincipal } from "../utils/helpers";

export default function Header() {
  const { identity, clear } = useInternetIdentity();
  const queryClient = useQueryClient();
  const { data: profile } = useGetCallerUserProfile();
  const { data: isAdmin } = useIsAdmin();
  const routerState = useRouterState();
  const [searchOpen, setSearchOpen] = useState(false);

  const principal = identity?.getPrincipal().toString() ?? "";
  const displayName = profile?.displayName || truncatePrincipal(principal);
  const initials = getInitials(displayName);
  const avatarGradient = avatarColor(displayName);
  const currentPath = routerState.location.pathname;

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
  };

  return (
    <header className="sticky top-0 z-50 w-full">
      <div className="glass-bright border-b border-white/8 shadow-glass">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Left: Logo */}
          <Link
            to="/"
            data-ocid="nav.link"
            className="flex items-center gap-2.5 shrink-0"
          >
            <div className="w-8 h-8 rounded-lg glass glow-cyan flex items-center justify-center">
              <Shield className="w-4 h-4 text-neon-cyan" />
            </div>
            <span className="font-bold text-lg tracking-tight text-neon-gradient">
              SafeHub
            </span>
          </Link>

          {/* Center: Nav */}
          <nav className="hidden md:flex items-center gap-1">
            <Link
              to="/"
              data-ocid="nav.feed.link"
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                currentPath === "/"
                  ? "text-neon-cyan bg-neon-cyan/10"
                  : "text-muted-foreground hover:text-foreground hover:bg-white/5"
              }`}
            >
              Feed
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                data-ocid="nav.admin.link"
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  currentPath === "/admin"
                    ? "text-neon-purple bg-neon-purple/10"
                    : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                }`}
              >
                Admin Panel
              </Link>
            )}
          </nav>

          {/* Right: Actions */}
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              data-ocid="nav.search_input"
              onClick={() => setSearchOpen(!searchOpen)}
              className="w-8 h-8 rounded-xl hover:bg-white/8 text-muted-foreground hover:text-foreground"
            >
              <Search className="w-4 h-4" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="w-8 h-8 rounded-xl hover:bg-white/8 relative text-muted-foreground hover:text-foreground"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-neon-cyan" />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  data-ocid="nav.profile.dropdown_menu"
                  className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl glass border border-white/10 hover:border-white/20 transition-all"
                >
                  <div
                    className={`w-6 h-6 rounded-full bg-gradient-to-br ${avatarGradient} flex items-center justify-center text-xs font-bold text-white shrink-0`}
                  >
                    {initials}
                  </div>
                  <span className="text-sm font-medium text-foreground hidden sm:block max-w-[120px] truncate">
                    {displayName}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="glass-bright border-white/12 rounded-xl min-w-44"
              >
                <DropdownMenuItem className="text-muted-foreground text-xs py-2 cursor-default">
                  <User className="w-3.5 h-3.5 mr-2" />
                  {truncatePrincipal(principal)}
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-white/8" />
                <DropdownMenuItem
                  data-ocid="nav.logout.button"
                  onClick={handleLogout}
                  className="text-neon-red/80 hover:text-neon-red cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5 mr-2" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
}
