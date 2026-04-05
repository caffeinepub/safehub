import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AlertTriangle, CheckCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useReportPost } from "../hooks/useQueries";

interface Props {
  postId: bigint | null;
  onClose: () => void;
}

export default function ReportModal({ postId, onClose }: Props) {
  const [reason, setReason] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const reportPost = useReportPost();

  const open = postId !== null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim() || !postId) return;
    try {
      await reportPost.mutateAsync({ postId, reason: reason.trim() });
      setSubmitted(true);
    } catch {
      toast.error("Failed to submit report. Please try again.");
    }
  };

  const handleClose = () => {
    setReason("");
    setSubmitted(false);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent
        data-ocid="report.dialog"
        className="glass-bright border-white/12 rounded-2xl max-w-md"
      >
        {submitted ? (
          <div
            data-ocid="report.success_state"
            className="py-6 flex flex-col items-center text-center"
          >
            <div className="w-14 h-14 rounded-2xl bg-green-500/10 border border-green-500/20 flex items-center justify-center mb-4">
              <CheckCircle className="w-7 h-7 text-green-400" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              Report Submitted
            </h3>
            <p className="text-sm text-muted-foreground mb-6">
              Thank you for helping keep SafeHub safe. Our moderators will
              review this report.
            </p>
            <Button
              data-ocid="report.close_button"
              onClick={handleClose}
              className="rounded-xl bg-gradient-to-r from-neon-cyan to-neon-purple text-background font-semibold border-0"
            >
              Done
            </Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-neon-red/10 border border-neon-red/20 flex items-center justify-center">
                  <AlertTriangle className="w-4 h-4 text-neon-red" />
                </div>
                <DialogTitle className="text-lg font-semibold text-foreground">
                  Report Post
                </DialogTitle>
              </div>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4 mt-2">
              <div className="space-y-1.5">
                <Label
                  htmlFor="report-reason"
                  className="text-sm text-foreground"
                >
                  Reason for report
                </Label>
                <Textarea
                  id="report-reason"
                  data-ocid="report.textarea"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Please describe why this post violates community guidelines..."
                  rows={4}
                  className="glass border-white/10 text-foreground placeholder:text-muted-foreground focus:border-neon-red/40 resize-none"
                />
              </div>

              <DialogFooter className="gap-2">
                <Button
                  type="button"
                  data-ocid="report.cancel_button"
                  variant="ghost"
                  onClick={handleClose}
                  className="rounded-xl text-muted-foreground hover:text-foreground hover:bg-white/8"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  data-ocid="report.submit_button"
                  disabled={!reason.trim() || reportPost.isPending}
                  className="rounded-xl bg-neon-red/80 hover:bg-neon-red text-white font-semibold border-0"
                >
                  {reportPost.isPending ? "Submitting..." : "Submit Report"}
                </Button>
              </DialogFooter>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
