import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface ReportResponse {
    timestamp: Time;
    reason: string;
    postId: bigint;
}
export type Time = bigint;
export interface PostInput {
    title: string;
    body: string;
}
export interface PostResponse {
    id: bigint;
    title: string;
    deleted: boolean;
    likeCount: bigint;
    body: string;
    author: Principal;
    timestamp: Time;
    likedByCaller: boolean;
}
export interface UserProfile {
    displayName: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createPost(postInput: PostInput): Promise<bigint>;
    deletePost(postId: bigint): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDisplayName(user: Principal): Promise<string | null>;
    getFeed(): Promise<Array<PostResponse>>;
    getReports(): Promise<Array<ReportResponse>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    hasLiked(postId: bigint): Promise<boolean>;
    isCallerAdmin(): Promise<boolean>;
    likePost(postId: bigint): Promise<boolean>;
    reportPost(postId: bigint, reason: string): Promise<void>;
    resolveReport(postId: bigint): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    setDisplayName(displayName: string): Promise<void>;
    unlikePost(postId: bigint): Promise<boolean>;
}
