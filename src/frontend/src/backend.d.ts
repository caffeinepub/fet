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
export type ConversationId = string;
export type MessageId = bigint;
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
export interface Message {
    id: MessageId;
    content: string;
    recipient: Principal;
    sender: Principal;
    timestamp: Time;
}
export interface ConversationSummary {
    id: ConversationId;
    lastMessage?: Message;
    participant: Principal;
    messageCount: bigint;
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
    getConversations(): Promise<Array<ConversationSummary>>;
    getCurrentUser(): Promise<Principal>;
    getGlobalFeed(offset: bigint, limit: bigint): Promise<Array<Post>>;
    getHomeFeed(user: Principal, offset: bigint, limit: bigint): Promise<Array<Post>>;
    getMessages(participant: Principal, offset: bigint, limit: bigint): Promise<Array<Message>>;
    getPost(postId: PostId): Promise<Post | null>;
    getPostComments(postId: PostId, offset: bigint, limit: bigint): Promise<Array<Comment>>;
    getUnreadMessagesCount(): Promise<bigint>;
    getUserPosts(user: Principal, offset: bigint, limit: bigint): Promise<Array<Post>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    isFollowing(user: Principal, target: Principal): Promise<boolean>;
    likePost(postId: PostId): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    searchPosts(searchTerm: string, offset: bigint, limit: bigint): Promise<Array<Post>>;
    searchUsers(searchTerm: string, offset: bigint, limit: bigint): Promise<Array<UserProfile>>;
    sendMessage(recipient: Principal, content: string): Promise<MessageId>;
    unfollow(userToUnfollow: Principal): Promise<void>;
    unlikePost(postId: PostId): Promise<void>;
}
