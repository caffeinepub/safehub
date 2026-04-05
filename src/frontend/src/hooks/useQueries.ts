import { Principal } from "@dfinity/principal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  PostInput,
  PostResponse,
  ReportResponse,
  UserProfile,
  UserRole,
} from "../backend";
import { useActor } from "./useActor";

// ─── Query: Caller User Profile ───────────────────────────────────────────────
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ["currentUserProfile"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

// ─── Query: Is Admin ──────────────────────────────────────────────────────────
export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Query: Caller Role ───────────────────────────────────────────────────────
export function useCallerRole() {
  const { actor, isFetching } = useActor();
  return useQuery<UserRole>({
    queryKey: ["callerRole"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getCallerUserRole();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Query: Feed ──────────────────────────────────────────────────────────────
export function useFeed() {
  const { actor, isFetching } = useActor();
  return useQuery<PostResponse[]>({
    queryKey: ["feed"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getFeed();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Query: Reports ───────────────────────────────────────────────────────────
export function useReports() {
  const { actor, isFetching } = useActor();
  return useQuery<ReportResponse[]>({
    queryKey: ["reports"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getReports();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Mutation: Save Profile ───────────────────────────────────────────────────
export function useSaveProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("Actor not available");
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["currentUserProfile"] });
    },
  });
}

// ─── Mutation: Create Post ────────────────────────────────────────────────────
export function useCreatePost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: PostInput) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createPost(input);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["feed"] });
    },
  });
}

// ─── Mutation: Like/Unlike Post ───────────────────────────────────────────────
export function useLikePost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      postId,
      liked,
    }: { postId: bigint; liked: boolean }) => {
      if (!actor) throw new Error("Actor not available");
      if (liked) {
        return actor.unlikePost(postId);
      }
      return actor.likePost(postId);
    },
    onMutate: async ({ postId, liked }) => {
      await queryClient.cancelQueries({ queryKey: ["feed"] });
      const prev = queryClient.getQueryData<PostResponse[]>(["feed"]);
      queryClient.setQueryData<PostResponse[]>(["feed"], (old) =>
        (old || []).map((p) =>
          p.id === postId
            ? {
                ...p,
                likedByCaller: !liked,
                likeCount: p.likeCount + BigInt(liked ? -1 : 1),
              }
            : p,
        ),
      );
      return { prev };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(["feed"], ctx.prev);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["feed"] });
    },
  });
}

// ─── Mutation: Report Post ────────────────────────────────────────────────────
export function useReportPost() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async ({
      postId,
      reason,
    }: { postId: bigint; reason: string }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.reportPost(postId, reason);
    },
  });
}

// ─── Mutation: Delete Post ────────────────────────────────────────────────────
export function useDeletePost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (postId: bigint) => {
      if (!actor) throw new Error("Actor not available");
      return actor.deletePost(postId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["feed"] });
    },
  });
}

// ─── Mutation: Resolve Report ─────────────────────────────────────────────────
export function useResolveReport() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (postId: bigint) => {
      if (!actor) throw new Error("Actor not available");
      return actor.resolveReport(postId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reports"] });
    },
  });
}

// ─── Mutation: Assign Role ────────────────────────────────────────────────────
export function useAssignRole() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async ({
      principal,
      role,
    }: { principal: string; role: UserRole }) => {
      if (!actor) throw new Error("Actor not available");
      const p = Principal.fromText(principal);
      return actor.assignCallerUserRole(p, role);
    },
  });
}
