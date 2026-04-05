import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { User } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useSaveProfile } from "../hooks/useQueries";

interface Props {
  open: boolean;
}

export default function SetupProfileModal({ open }: Props) {
  const [name, setName] = useState("");
  const saveProfile = useSaveProfile();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await saveProfile.mutateAsync({ displayName: name.trim() });
      toast.success("Profile created!");
    } catch {
      toast.error("Failed to save profile. Please try again.");
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <Dialog open={open}>
          <DialogContent
            data-ocid="profile_setup.dialog"
            className="glass-bright border-white/10 rounded-2xl max-w-md"
            onPointerDownOutside={(e) => e.preventDefault()}
          >
            <DialogHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl glass glow-cyan flex items-center justify-center">
                  <User className="w-5 h-5 text-neon-cyan" />
                </div>
                <DialogTitle className="text-lg font-semibold text-foreground">
                  Set Up Your Profile
                </DialogTitle>
              </div>
            </DialogHeader>

            <p className="text-sm text-muted-foreground mb-4">
              Choose a display name so community members can recognize you.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label
                  htmlFor="display-name"
                  className="text-sm text-foreground"
                >
                  Display Name
                </Label>
                <Input
                  id="display-name"
                  data-ocid="profile_setup.input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Alex Chen"
                  className="glass border-white/10 text-foreground placeholder:text-muted-foreground focus:border-neon-cyan/40 focus:ring-neon-cyan/20"
                  autoFocus
                />
              </div>

              <Button
                data-ocid="profile_setup.submit_button"
                type="submit"
                disabled={!name.trim() || saveProfile.isPending}
                className="w-full h-11 rounded-xl bg-gradient-to-r from-neon-cyan to-neon-purple text-background font-semibold border-0 hover:opacity-90"
              >
                {saveProfile.isPending ? "Saving..." : "Continue to SafeHub"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </AnimatePresence>
  );
}
