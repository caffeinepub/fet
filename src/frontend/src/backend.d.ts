import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export type CommentId = bigint;
export type Time = bigint;
export interface Comment {
    id: CommentId;
    content: string;
    author: Principal;
    timestamp: Time;
    postId: PostId;
}
export type PostId = bigint;
export interface Post {
    id: PostId;
    video?: ExternalBlob;
    author: Principal;
    timestamp: Time;
    caption: string;
    commentsCount: bigint;
    image?: ExternalBlob;
    likesCount: bigint;
}
export interface UserProfile {
    bio: string;
    displayName: string;
    followersCount: bigint;
    handle: string;
    followingCount: bigint;
    postsCount: bigint;
    avatar?: ExternalBlob;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addComment(postId: PostId, content: string): Promise<CommentId>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createOrUpdateProfile(displayName: string, handle: string, bio: string, avatar: ExternalBlob | null): Promise<void>;
    createPost(caption: string, image: ExternalBlob | null): Promise<PostId>;
    createPostWithVideo(caption: string, image: ExternalBlob | null, video: ExternalBlob | null): Promise<PostId>;
    follow(userToFollow: Principal): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCurrentUser(): Promise<Principal>;
    getGlobalFeed(offset: bigint, limit: bigint): Promise<Array<Post>>;
    getHomeFeed(user: Principal, offset: bigint, limit: bigint): Promise<Array<Post>>;
    getPost(postId: PostId): Promise<Post | null>;
    getPostComments(postId: PostId, offset: bigint, limit: bigint): Promise<Array<Comment>>;
    getUserPosts(user: Principal, offset: bigint, limit: bigint): Promise<Array<Post>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    isFollowing(user: Principal, target: Principal): Promise<boolean>;
    likePost(postId: PostId): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    searchPosts(searchTerm: string, offset: bigint, limit: bigint): Promise<Array<Post>>;
    searchUsers(searchTerm: string, offset: bigint, limit: bigint): Promise<Array<UserProfile>>;
    unfollow(userToUnfollow: Principal): Promise<void>;
    unlikePost(postId: PostId): Promise<void>;
}
