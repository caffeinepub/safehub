import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  CheckCircle,
  ChevronRight,
  Clock,
  Loader2,
  Shield,
  Trash2,
  UserCog,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { UserRole } from "../backend";
import { useFeed, useIsAdmin, useReports } from "../hooks/useQueries";
import {
  useAssignRole,
  useDeletePost,
  useResolveReport,
} from "../hooks/useQueries";
import { relativeTime, truncatePrincipal } from "../utils/helpers";

export default function AdminPage() {
  const { data: isAdmin, isLoading: checkingAdmin } = useIsAdmin();
  const { data: reports, isLoading: loadingReports } = useReports();
  const { data: feed, isLoading: loadingFeed } = useFeed();
  const resolveReport = useResolveReport();
  const deletePost = useDeletePost();
  const assignRole = useAssignRole();

  const [principalInput, setPrincipalInput] = useState("");
  const [assignPending, setAssignPending] = useState<"admin" | "user" | null>(
    null,
  );

  const handleResolve = async (postId: bigint) => {
    try {
      await resolveReport.mutateAsync(postId);
      toast.success("Report resolved.");
    } catch {
      toast.error("Failed to resolve report.");
    }
  };

  const handleDeletePost = async (postId: bigint) => {
    try {
      await deletePost.mutateAsync(postId);
      toast.success("Post deleted.");
    } catch {
      toast.error("Failed to delete post.");
    }
  };

  const handleAssign = async (role: "admin" | "user") => {
    if (!principalInput.trim()) return;
    setAssignPending(role);
    try {
      await assignRole.mutateAsync({
        principal: principalInput.trim(),
        role: role === "admin" ? UserRole.admin : UserRole.user,
      });
      toast.success(
        `User ${role === "admin" ? "promoted to admin" : "demoted to user"}.`,
      );
      setPrincipalInput("");
    } catch {
      toast.error("Failed to assign role. Check the principal ID.");
    } finally {
      setAssignPending(null);
    }
  };

  if (checkingAdmin) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-12 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-neon-cyan" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="glass rounded-2xl p-12 text-center">
          <Shield className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-40" />
          <h2 className="text-xl font-semibold text-foreground mb-2">
            Access Denied
          </h2>
          <p className="text-muted-foreground mb-6">
            You don't have admin privileges to access this panel.
          </p>
          <Link to="/">
            <Button className="rounded-xl glass border-white/10 text-foreground hover:bg-white/8">
              <ChevronRight className="w-4 h-4 mr-2" />
              Back to Feed
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const livePosts = (feed || []).filter((p) => !p.deleted);
  const pendingReports = reports || [];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-4 mb-8"
      >
        <div className="w-12 h-12 rounded-2xl glass glow-purple flex items-center justify-center">
          <Shield className="w-6 h-6 text-neon-purple" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Admin Panel</h1>
          <p className="text-sm text-muted-foreground">
            Manage reports, users, and content
          </p>
        </div>
        <Badge className="ml-auto bg-neon-purple/15 text-neon-purple border-neon-purple/30 text-xs">
          Admin Access
        </Badge>
      </motion.div>

      <Tabs data-ocid="admin.tab" defaultValue="reports">
        <TabsList className="glass border-white/10 rounded-xl p-1 mb-6">
          <TabsTrigger
            value="reports"
            data-ocid="admin.reports.tab"
            className="rounded-lg data-[state=active]:bg-neon-purple/15 data-[state=active]:text-neon-purple text-muted-foreground"
          >
            <AlertTriangle className="w-3.5 h-3.5 mr-1.5" />
            Reports
            {pendingReports.length > 0 && (
              <span className="ml-1.5 bg-neon-red/80 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                {pendingReports.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger
            value="users"
            data-ocid="admin.users.tab"
            className="rounded-lg data-[state=active]:bg-neon-purple/15 data-[state=active]:text-neon-purple text-muted-foreground"
          >
            <UserCog className="w-3.5 h-3.5 mr-1.5" />
            User Management
          </TabsTrigger>
          <TabsTrigger
            value="posts"
            data-ocid="admin.posts.tab"
            className="rounded-lg data-[state=active]:bg-neon-purple/15 data-[state=active]:text-neon-purple text-muted-foreground"
          >
            <Trash2 className="w-3.5 h-3.5 mr-1.5" />
            Post Management
          </TabsTrigger>
        </TabsList>

        {/* Reports Tab */}
        <TabsContent value="reports">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass rounded-2xl overflow-hidden"
          >
            <div className="p-4 border-b border-white/8">
              <h2 className="font-semibold text-foreground">Pending Reports</h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                {pendingReports.length} report
                {pendingReports.length !== 1 ? "s" : ""} awaiting review
              </p>
            </div>

            {loadingReports ? (
              <div
                data-ocid="admin.reports.loading_state"
                className="p-4 space-y-3"
              >
                {[1, 2].map((i) => (
                  <Skeleton
                    key={i}
                    className="h-12 w-full rounded-xl bg-white/6"
                  />
                ))}
              </div>
            ) : pendingReports.length === 0 ? (
              <div
                data-ocid="admin.reports.empty_state"
                className="p-12 text-center"
              >
                <CheckCircle className="w-10 h-10 text-green-400 mx-auto mb-3 opacity-60" />
                <p className="text-muted-foreground">No pending reports</p>
                <p className="text-sm text-muted-foreground/60">
                  The community is behaving well!
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="border-white/8 hover:bg-transparent">
                    <TableHead className="text-muted-foreground text-xs">
                      Post ID
                    </TableHead>
                    <TableHead className="text-muted-foreground text-xs">
                      Reason
                    </TableHead>
                    <TableHead className="text-muted-foreground text-xs">
                      Time
                    </TableHead>
                    <TableHead className="text-muted-foreground text-xs text-right">
                      Action
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pendingReports.map((report, i) => (
                    <TableRow
                      key={`${report.postId}-${i}`}
                      data-ocid={`admin.reports.item.${i + 1}`}
                      className="border-white/6 hover:bg-white/3"
                    >
                      <TableCell className="font-mono text-xs text-neon-cyan">
                        #{report.postId.toString()}
                      </TableCell>
                      <TableCell className="text-sm text-foreground max-w-xs truncate">
                        {report.reason}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {relativeTime(report.timestamp)}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          data-ocid={`admin.reports.item.${i + 1}.confirm_button`}
                          onClick={() => handleResolve(report.postId)}
                          disabled={resolveReport.isPending}
                          className="h-7 px-3 rounded-lg text-xs bg-green-500/15 text-green-400 hover:bg-green-500/25 border border-green-500/20"
                        >
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Resolve
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </motion.div>
        </TabsContent>

        {/* User Management Tab */}
        <TabsContent value="users">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass rounded-2xl p-6"
          >
            <h2 className="font-semibold text-foreground mb-1">
              Role Assignment
            </h2>
            <p className="text-sm text-muted-foreground mb-6">
              Enter a principal ID to promote or demote a user's role.
            </p>

            <div className="space-y-4 max-w-lg">
              <div className="space-y-2">
                <Label
                  htmlFor="principal-input"
                  className="text-sm text-foreground"
                >
                  Principal ID
                </Label>
                <Input
                  id="principal-input"
                  data-ocid="admin.users.input"
                  value={principalInput}
                  onChange={(e) => setPrincipalInput(e.target.value)}
                  placeholder="e.g. ryjl3-tyaaa-aaaaa-aaaba-cai"
                  className="glass border-white/10 text-foreground placeholder:text-muted-foreground font-mono text-sm focus:border-neon-purple/40"
                />
              </div>

              <div className="flex gap-3">
                <Button
                  data-ocid="admin.users.promote.primary_button"
                  onClick={() => handleAssign("admin")}
                  disabled={!principalInput.trim() || assignPending !== null}
                  className="flex-1 rounded-xl bg-neon-purple/20 text-neon-purple hover:bg-neon-purple/30 border border-neon-purple/30 font-semibold"
                >
                  {assignPending === "admin" ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Shield className="w-4 h-4 mr-2" />
                  )}
                  Promote to Admin
                </Button>
                <Button
                  data-ocid="admin.users.demote.secondary_button"
                  onClick={() => handleAssign("user")}
                  disabled={!principalInput.trim() || assignPending !== null}
                  variant="outline"
                  className="flex-1 rounded-xl glass border-white/10 text-muted-foreground hover:text-foreground hover:bg-white/8"
                >
                  {assignPending === "user" ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <UserCog className="w-4 h-4 mr-2" />
                  )}
                  Demote to User
                </Button>
              </div>
            </div>
          </motion.div>
        </TabsContent>

        {/* Post Management Tab */}
        <TabsContent value="posts">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass rounded-2xl overflow-hidden"
          >
            <div className="p-4 border-b border-white/8">
              <h2 className="font-semibold text-foreground">All Posts</h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                {livePosts.length} active post
                {livePosts.length !== 1 ? "s" : ""}
              </p>
            </div>

            {loadingFeed ? (
              <div
                data-ocid="admin.posts.loading_state"
                className="p-4 space-y-3"
              >
                {[1, 2, 3].map((i) => (
                  <Skeleton
                    key={i}
                    className="h-12 w-full rounded-xl bg-white/6"
                  />
                ))}
              </div>
            ) : livePosts.length === 0 ? (
              <div
                data-ocid="admin.posts.empty_state"
                className="p-12 text-center"
              >
                <p className="text-muted-foreground">No posts yet.</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="border-white/8 hover:bg-transparent">
                    <TableHead className="text-muted-foreground text-xs">
                      ID
                    </TableHead>
                    <TableHead className="text-muted-foreground text-xs">
                      Title
                    </TableHead>
                    <TableHead className="text-muted-foreground text-xs">
                      Author
                    </TableHead>
                    <TableHead className="text-muted-foreground text-xs">
                      Likes
                    </TableHead>
                    <TableHead className="text-muted-foreground text-xs text-right">
                      Action
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {livePosts.map((post, i) => (
                    <TableRow
                      key={post.id.toString()}
                      data-ocid={`admin.posts.item.${i + 1}`}
                      className="border-white/6 hover:bg-white/3"
                    >
                      <TableCell className="font-mono text-xs text-neon-cyan">
                        #{post.id.toString()}
                      </TableCell>
                      <TableCell className="text-sm text-foreground max-w-xs truncate">
                        {post.title}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {truncatePrincipal(post.author.toString())}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {post.likeCount.toString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          data-ocid={`admin.posts.item.${i + 1}.delete_button`}
                          onClick={() => handleDeletePost(post.id)}
                          disabled={deletePost.isPending}
                          className="h-7 px-3 rounded-lg text-xs bg-neon-red/10 text-neon-red hover:bg-neon-red/20 border border-neon-red/20"
                        >
                          <Trash2 className="w-3 h-3 mr-1" />
                          Delete
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </motion.div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
