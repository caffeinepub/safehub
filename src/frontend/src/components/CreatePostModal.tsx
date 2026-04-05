import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PenLine } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useCreatePost } from "../hooks/useQueries";

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function CreatePostModal({ open, onClose }: Props) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const createPost = useCreatePost();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    try {
      await createPost.mutateAsync({ title: title.trim(), body: body.trim() });
      toast.success("Post published!");
      setTitle("");
      setBody("");
      onClose();
    } catch {
      toast.error("Failed to create post. Please try again.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        data-ocid="create_post.dialog"
        className="glass-bright border-white/12 rounded-2xl max-w-lg"
      >
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl glass glow-cyan flex items-center justify-center">
              <PenLine className="w-4 h-4 text-neon-cyan" />
            </div>
            <DialogTitle className="text-lg font-semibold text-foreground">
              Create a Post
            </DialogTitle>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label htmlFor="post-title" className="text-sm text-foreground">
              Title
            </Label>
            <Input
              id="post-title"
              data-ocid="create_post.input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What's on your mind?"
              maxLength={120}
              className="glass border-white/10 text-foreground placeholder:text-muted-foreground focus:border-neon-cyan/40"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="post-body" className="text-sm text-foreground">
              Content
            </Label>
            <Textarea
              id="post-body"
              data-ocid="create_post.textarea"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Share your thoughts with the community..."
              rows={5}
              className="glass border-white/10 text-foreground placeholder:text-muted-foreground focus:border-neon-cyan/40 resize-none"
            />
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              data-ocid="create_post.cancel_button"
              variant="ghost"
              onClick={onClose}
              className="rounded-xl text-muted-foreground hover:text-foreground hover:bg-white/8"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              data-ocid="create_post.submit_button"
              disabled={!title.trim() || !body.trim() || createPost.isPending}
              className="rounded-xl bg-gradient-to-r from-neon-cyan to-neon-purple text-background font-semibold border-0 hover:opacity-90"
            >
              {createPost.isPending ? "Publishing..." : "Publish Post"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
