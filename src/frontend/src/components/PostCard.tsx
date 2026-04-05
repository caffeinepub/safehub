import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Flag,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Share2,
  Trash2,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { PostResponse } from "../backend";
import { useDeletePost, useLikePost } from "../hooks/useQueries";
import {
  avatarColor,
  getInitials,
  relativeTime,
  truncatePrincipal,
} from "../utils/helpers";

interface Props {
  post: PostResponse;
  index: number;
  isAdmin: boolean;
  currentPrincipal?: string;
  displayName?: string;
  onReport: (postId: bigint) => void;
}

export default function PostCard({
  post,
  index,
  isAdmin,
  displayName,
  onReport,
}: Props) {
  const likePost = useLikePost();
  const deletePost = useDeletePost();
  const [copied, setCopied] = useState(false);

  const authorName = displayName || truncatePrincipal(post.author.toString());
  const initials = getInitials(authorName);
  const gradient = avatarColor(authorName);

  const handleLike = () => {
    likePost.mutate({ postId: post.id, liked: post.likedByCaller });
  };

  const handleDelete = async () => {
    try {
      await deletePost.mutateAsync(post.id);
      toast.success("Post deleted.");
    } catch {
      toast.error("Failed to delete post.");
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(
      `${window.location.href}?post=${post.id.toString()}`,
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success("Link copied!");
  };

  if (post.deleted) return null;

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.4 }}
      data-ocid={`feed.item.${index + 1}`}
      className="glass rounded-2xl glow-card overflow-hidden group hover:border-neon-cyan/20 transition-all duration-300"
    >
      {/* Card inner highlight */}
      <div className="inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-neon-cyan/20 to-transparent" />

      <div className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center text-xs font-bold text-white shrink-0`}
            >
              {initials}
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground leading-tight">
                {authorName}
              </p>
              <p className="text-xs text-muted-foreground">
                {relativeTime(post.timestamp)}
              </p>
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="w-7 h-7 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white/8 text-muted-foreground"
              >
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="glass-bright border-white/12 rounded-xl"
            >
              <DropdownMenuItem
                data-ocid={`feed.item.${index + 1}.report.button`}
                onClick={() => onReport(post.id)}
                className="text-neon-red/80 hover:text-neon-red cursor-pointer text-sm"
              >
                <Flag className="w-3.5 h-3.5 mr-2" />
                Report post
              </DropdownMenuItem>
              {isAdmin && (
                <DropdownMenuItem
                  data-ocid={`feed.item.${index + 1}.delete_button`}
                  onClick={handleDelete}
                  className="text-neon-red/80 hover:text-neon-red cursor-pointer text-sm"
                >
                  <Trash2 className="w-3.5 h-3.5 mr-2" />
                  Delete post
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Content */}
        <div className="mb-4">
          <h3 className="font-semibold text-foreground text-base mb-1.5 leading-snug">
            {post.title}
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
            {post.body}
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-3 border-t border-white/6">
          <div className="flex items-center gap-1">
            {/* Like */}
            <button
              type="button"
              data-ocid={`feed.item.${index + 1}.toggle`}
              onClick={handleLike}
              disabled={likePost.isPending}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-all ${
                post.likedByCaller
                  ? "text-neon-cyan bg-neon-cyan/15 hover:bg-neon-cyan/20"
                  : "text-muted-foreground hover:text-neon-cyan hover:bg-neon-cyan/10"
              }`}
            >
              <Heart
                className={`w-4 h-4 transition-transform ${post.likedByCaller ? "fill-current scale-110" : ""}`}
              />
              <span>{post.likeCount.toString()}</span>
            </button>

            {/* Comment */}
            <button
              type="button"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm text-muted-foreground hover:text-foreground hover:bg-white/6 transition-all"
            >
              <MessageCircle className="w-4 h-4" />
              <span>0</span>
            </button>

            {/* Share */}
            <button
              type="button"
              data-ocid={`feed.item.${index + 1}.secondary_button`}
              onClick={handleShare}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm text-muted-foreground hover:text-foreground hover:bg-white/6 transition-all"
            >
              <Share2 className="w-4 h-4" />
              <span>{copied ? "Copied!" : "Share"}</span>
            </button>
          </div>

          {/* Report */}
          <button
            type="button"
            data-ocid={`feed.item.${index + 1}.open_modal_button`}
            onClick={() => onReport(post.id)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs text-neon-red/60 hover:text-neon-red hover:bg-neon-red/10 transition-all"
          >
            <Flag className="w-3.5 h-3.5" />
            Report
          </button>
        </div>
      </div>
    </motion.article>
  );
}
