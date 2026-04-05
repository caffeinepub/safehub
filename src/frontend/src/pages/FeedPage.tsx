import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Globe,
  Hash,
  LifeBuoy,
  Megaphone,
  MessageSquare,
  Plus,
  TrendingUp,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useMemo, useState } from "react";
import type { PostResponse } from "../backend";
import CreatePostModal from "../components/CreatePostModal";
import PostCard from "../components/PostCard";
import ReportModal from "../components/ReportModal";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useFeed,
  useGetCallerUserProfile,
  useIsAdmin,
} from "../hooks/useQueries";
import {
  avatarColor,
  extractTags,
  getInitials,
  truncatePrincipal,
} from "../utils/helpers";

// Sample posts shown when feed is empty
const SAMPLE_POSTS: PostResponse[] = [
  {
    id: BigInt(-1),
    title: "Welcome to SafeHub Community!",
    body: "We're thrilled to launch SafeHub — a secure, privacy-first community platform built on the Internet Computer. Your identity is protected, your data is yours. Let's build something amazing together.",
    author: { toString: () => "aaaaa-aa" } as any,
    timestamp: BigInt((Date.now() - 2 * 60 * 1000) * 1_000_000),
    likeCount: BigInt(24),
    likedByCaller: false,
    deleted: false,
  },
  {
    id: BigInt(-2),
    title: "Community Guidelines & Code of Conduct",
    body: "To keep SafeHub a great place for everyone, please review our community guidelines. Be respectful, stay on-topic, and report any content that violates our policies. Together we maintain a healthy environment.",
    author: { toString: () => "bbbbb-bb" } as any,
    timestamp: BigInt((Date.now() - 45 * 60 * 1000) * 1_000_000),
    likeCount: BigInt(18),
    likedByCaller: false,
    deleted: false,
  },
  {
    id: BigInt(-3),
    title: "How ICP Gives You True Data Sovereignty",
    body: "Unlike traditional platforms, SafeHub runs entirely on the Internet Computer Protocol. This means no centralized servers, no big-tech surveillance, and cryptographic guarantees that your posts and interactions are tamper-proof.",
    author: { toString: () => "ccccc-cc" } as any,
    timestamp: BigInt((Date.now() - 3 * 60 * 60 * 1000) * 1_000_000),
    likeCount: BigInt(31),
    likedByCaller: true,
    deleted: false,
  },
];

const SAMPLE_NAMES: Record<string, string> = {
  "aaaaa-aa": "SafeHub Team",
  "bbbbb-bb": "Moderator Alex",
  "ccccc-cc": "Crypto Evangelist",
};

const CATEGORIES = [
  { id: "all", label: "All Posts", icon: Globe },
  { id: "announcements", label: "Announcements", icon: Megaphone },
  { id: "general", label: "General", icon: MessageSquare },
  { id: "support", label: "Support", icon: LifeBuoy },
  { id: "community", label: "Community", icon: Users },
];

export default function FeedPage() {
  const { data: feed, isLoading } = useFeed();
  const { data: isAdmin } = useIsAdmin();
  const { data: myProfile } = useGetCallerUserProfile();
  const { identity } = useInternetIdentity();
  const { actor } = useActor();

  const [category, setCategory] = useState("all");
  const [createOpen, setCreateOpen] = useState(false);
  const [reportPostId, setReportPostId] = useState<bigint | null>(null);
  const [authorNames, setAuthorNames] =
    useState<Record<string, string>>(SAMPLE_NAMES);

  const myPrincipal = identity?.getPrincipal().toString() ?? "";

  // Resolve display names for feed posts
  const livePosts = feed || [];
  const hasLivePosts = livePosts.filter((p) => !p.deleted).length > 0;
  const displayPosts: PostResponse[] = hasLivePosts ? livePosts : SAMPLE_POSTS;
  const isSample = !hasLivePosts;

  // Fetch display names for authors we don't know yet
  const fetchAuthorNames = useCallback(
    async (posts: PostResponse[]) => {
      if (!actor || isSample) return;
      const unknown = posts
        .filter((p) => !authorNames[p.author.toString()])
        .map((p) => p.author.toString());
      if (unknown.length === 0) return;
      const unique = [...new Set(unknown)];
      const results = await Promise.all(
        unique.map(async (pid) => {
          try {
            const { Principal } = await import("@dfinity/principal");
            const p = Principal.fromText(pid);
            const name = await actor.getDisplayName(p);
            return [pid, name || truncatePrincipal(pid)] as [string, string];
          } catch {
            return [pid, truncatePrincipal(pid)] as [string, string];
          }
        }),
      );
      setAuthorNames((prev) => {
        const next = { ...prev };
        for (const [pid, name] of results) {
          next[pid] = name;
        }
        return next;
      });
    },
    [actor, isSample, authorNames],
  );

  // Trigger name fetch when posts change
  useMemo(() => {
    fetchAuthorNames(displayPosts);
  }, [displayPosts, fetchAuthorNames]);

  // Category filter
  const filtered = useMemo(() => {
    if (category === "all") return displayPosts.filter((p) => !p.deleted);
    return displayPosts.filter((p) => {
      if (p.deleted) return false;
      const tags = extractTags(p.title);
      return (
        tags.includes(category) ||
        (category === "announcements" && tags.includes("announcement"))
      );
    });
  }, [displayPosts, category]);

  // Extract trending tags from posts
  const trendingTags = useMemo(() => {
    const tagCounts: Record<string, number> = {};
    for (const p of displayPosts.filter((p) => !p.deleted)) {
      for (const t of extractTags(p.title)) {
        tagCounts[t] = (tagCounts[t] || 0) + 1;
      }
    }
    return Object.entries(tagCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 8)
      .map(([tag]) => tag);
  }, [displayPosts]);

  // Recent "members" from post authors (unique)
  const recentMembers = useMemo(() => {
    const seen = new Set<string>();
    return displayPosts
      .filter((p) => !p.deleted)
      .filter((p) => {
        const pid = p.author.toString();
        if (seen.has(pid)) return false;
        seen.add(pid);
        return true;
      })
      .slice(0, 5);
  }, [displayPosts]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Page Title */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10"
      >
        <h1 className="text-4xl md:text-5xl font-bold text-foreground neon-underline inline-block mb-3">
          SafeHub Community Feed
        </h1>
        <p className="text-muted-foreground mt-4 text-base">
          Connect safely, share freely.
        </p>
      </motion.div>

      {/* Three-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr_220px] gap-6">
        {/* Left: Categories */}
        <aside>
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="glass rounded-2xl p-4 sticky top-24"
          >
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-1">
              Categories
            </h2>
            <nav className="space-y-1">
              {CATEGORIES.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  data-ocid={`categories.${id}.tab`}
                  onClick={() => setCategory(id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-left ${
                    category === id
                      ? "text-neon-cyan bg-neon-cyan/10 border border-neon-cyan/20"
                      : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${category === id ? "text-neon-cyan" : ""}`}
                  />
                  {label}
                </button>
              ))}
            </nav>
          </motion.div>
        </aside>

        {/* Center: Feed */}
        <main>
          {isLoading ? (
            <div data-ocid="feed.loading_state" className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="glass rounded-2xl p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <Skeleton className="w-9 h-9 rounded-full bg-white/8" />
                    <div className="space-y-2">
                      <Skeleton className="w-24 h-3 rounded bg-white/8" />
                      <Skeleton className="w-16 h-2 rounded bg-white/6" />
                    </div>
                  </div>
                  <Skeleton className="w-full h-4 rounded bg-white/8 mb-2" />
                  <Skeleton className="w-3/4 h-3 rounded bg-white/6" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <motion.div
              data-ocid="feed.empty_state"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass rounded-2xl p-12 text-center"
            >
              <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-40" />
              <p className="text-muted-foreground">
                No posts in this category yet.
              </p>
              <p className="text-sm text-muted-foreground/60 mt-1">
                Be the first to post!
              </p>
            </motion.div>
          ) : (
            <div className="space-y-4">
              {isSample && (
                <p className="text-xs text-center text-muted-foreground/50 mb-2">
                  Showing sample posts — be the first to publish!
                </p>
              )}
              {filtered.map((post, i) => (
                <PostCard
                  key={post.id.toString()}
                  post={post}
                  index={i}
                  isAdmin={!!isAdmin}
                  currentPrincipal={myPrincipal}
                  displayName={
                    isSample
                      ? SAMPLE_NAMES[post.author.toString()]
                      : authorNames[post.author.toString()] ||
                        (post.author.toString() === myPrincipal &&
                          myProfile?.displayName) ||
                        undefined
                  }
                  onReport={setReportPostId}
                />
              ))}
            </div>
          )}
        </main>

        {/* Right: Sidebar */}
        <aside>
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-4 sticky top-24"
          >
            {/* Trending Tags */}
            <div className="glass rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp className="w-4 h-4 text-neon-cyan" />
                <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Trending Tags
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {trendingTags.length > 0 ? (
                  trendingTags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      data-ocid={`tags.${tag}.toggle`}
                      onClick={() => setCategory(tag)}
                      className="px-2.5 py-1 rounded-full text-xs glass border border-white/10 text-muted-foreground hover:text-neon-cyan hover:border-neon-cyan/30 transition-all"
                    >
                      <Hash className="w-2.5 h-2.5 inline mr-0.5" />
                      {tag}
                    </button>
                  ))
                ) : (
                  <p className="text-xs text-muted-foreground/50">
                    No tags yet
                  </p>
                )}
              </div>
            </div>

            {/* New Members */}
            <div className="glass rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <Users className="w-4 h-4 text-neon-purple" />
                <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Community Members
                </h2>
              </div>
              <div className="space-y-2.5">
                {recentMembers.map((post) => {
                  const pid = post.author.toString();
                  const name =
                    (isSample ? SAMPLE_NAMES[pid] : authorNames[pid]) ||
                    truncatePrincipal(pid);
                  const memberInitials = getInitials(name);
                  const gradient = avatarColor(name);
                  return (
                    <div key={pid} className="flex items-center gap-2">
                      <div
                        className={`w-7 h-7 rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center text-xs font-bold text-white shrink-0`}
                      >
                        {memberInitials}
                      </div>
                      <span className="text-sm text-muted-foreground truncate">
                        {name}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </aside>
      </div>

      {/* Floating CTA */}
      <motion.div
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.4 }}
        className="fixed bottom-8 right-8 z-40"
      >
        <Button
          data-ocid="feed.create_post.primary_button"
          onClick={() => setCreateOpen(true)}
          className="h-12 px-6 rounded-full bg-gradient-to-r from-neon-cyan to-neon-purple text-background font-semibold text-sm border-0 glow-cta hover:opacity-90 transition-all shadow-xl"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create Post
        </Button>
      </motion.div>

      <CreatePostModal open={createOpen} onClose={() => setCreateOpen(false)} />
      <ReportModal
        postId={reportPostId}
        onClose={() => setReportPostId(null)}
      />
    </div>
  );
}
