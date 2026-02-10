import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { UserProfile, Post, Comment, PostId, CommentId, ConversationSummary, Message } from '../backend';
import { Principal } from '@dfinity/principal';
import { ExternalBlob } from '../backend';

// Query Keys
export const queryKeys = {
  currentUserProfile: ['currentUserProfile'],
  userProfile: (userId: string) => ['userProfile', userId],
  userPosts: (userId: string, offset: number) => ['userPosts', userId, offset],
  homeFeed: (userId: string, offset: number) => ['homeFeed', userId, offset],
  globalFeed: (offset: number) => ['globalFeed', offset],
  post: (postId: string) => ['post', postId],
  postComments: (postId: string, offset: number) => ['postComments', postId, offset],
  isFollowing: (userId: string, targetId: string) => ['isFollowing', userId, targetId],
  searchUsers: (term: string, offset: number) => ['searchUsers', term, offset],
  searchPosts: (term: string, offset: number) => ['searchPosts', term, offset],
  conversations: ['conversations'],
  messages: (participantId: string, offset: number) => ['messages', participantId, offset],
};

// Profile Queries
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: queryKeys.currentUserProfile,
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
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

export function useGetUserProfile(userId: string) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<UserProfile | null>({
    queryKey: queryKeys.userProfile(userId),
    queryFn: async () => {
      if (!actor) return null;
      const principal = Principal.fromText(userId);
      return actor.getUserProfile(principal);
    },
    enabled: !!actor && !actorFetching && !!userId,
  });
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      await actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.currentUserProfile });
    },
  });
}

// Posts Queries
export function useCreatePost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ caption, image, video }: { caption: string; image: ExternalBlob | null; video?: ExternalBlob | null }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createPostWithVideo(caption, image, video || null);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['homeFeed'] });
      queryClient.invalidateQueries({ queryKey: ['globalFeed'] });
      queryClient.invalidateQueries({ queryKey: ['userPosts'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.currentUserProfile });
    },
  });
}

export function useGetUserPosts(userId: string, offset: number = 0, limit: number = 10) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Post[]>({
    queryKey: queryKeys.userPosts(userId, offset),
    queryFn: async () => {
      if (!actor) return [];
      const principal = Principal.fromText(userId);
      return actor.getUserPosts(principal, BigInt(offset), BigInt(limit));
    },
    enabled: !!actor && !actorFetching && !!userId,
  });
}

export function useGetHomeFeed(userId: string, offset: number = 0, limit: number = 10) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Post[]>({
    queryKey: queryKeys.homeFeed(userId, offset),
    queryFn: async () => {
      if (!actor) return [];
      const principal = Principal.fromText(userId);
      return actor.getHomeFeed(principal, BigInt(offset), BigInt(limit));
    },
    enabled: !!actor && !actorFetching && !!userId,
  });
}

export function useGetGlobalFeed(offset: number = 0, limit: number = 10) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Post[]>({
    queryKey: queryKeys.globalFeed(offset),
    queryFn: async () => {
      if (!actor) return [];
      return actor.getGlobalFeed(BigInt(offset), BigInt(limit));
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetPost(postId: string) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Post | null>({
    queryKey: queryKeys.post(postId),
    queryFn: async () => {
      if (!actor) return null;
      return actor.getPost(BigInt(postId));
    },
    enabled: !!actor && !actorFetching && !!postId,
  });
}

// Follow Queries
export function useIsFollowing(userId: string, targetId: string) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<boolean>({
    queryKey: queryKeys.isFollowing(userId, targetId),
    queryFn: async () => {
      if (!actor) return false;
      const userPrincipal = Principal.fromText(userId);
      const targetPrincipal = Principal.fromText(targetId);
      return actor.isFollowing(userPrincipal, targetPrincipal);
    },
    enabled: !!actor && !actorFetching && !!userId && !!targetId,
  });
}

export function useFollow() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userToFollow: string) => {
      if (!actor) throw new Error('Actor not available');
      const principal = Principal.fromText(userToFollow);
      await actor.follow(principal);
    },
    onSuccess: (_, userToFollow) => {
      queryClient.invalidateQueries({ queryKey: ['isFollowing'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.userProfile(userToFollow) });
      queryClient.invalidateQueries({ queryKey: queryKeys.currentUserProfile });
      queryClient.invalidateQueries({ queryKey: ['homeFeed'] });
    },
  });
}

export function useUnfollow() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userToUnfollow: string) => {
      if (!actor) throw new Error('Actor not available');
      const principal = Principal.fromText(userToUnfollow);
      await actor.unfollow(principal);
    },
    onSuccess: (_, userToUnfollow) => {
      queryClient.invalidateQueries({ queryKey: ['isFollowing'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.userProfile(userToUnfollow) });
      queryClient.invalidateQueries({ queryKey: queryKeys.currentUserProfile });
      queryClient.invalidateQueries({ queryKey: ['homeFeed'] });
    },
  });
}

// Likes Queries
export function useLikePost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (postId: PostId) => {
      if (!actor) throw new Error('Actor not available');
      await actor.likePost(postId);
    },
    onSuccess: (_, postId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.post(postId.toString()) });
      queryClient.invalidateQueries({ queryKey: ['homeFeed'] });
      queryClient.invalidateQueries({ queryKey: ['globalFeed'] });
      queryClient.invalidateQueries({ queryKey: ['userPosts'] });
    },
  });
}

export function useUnlikePost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (postId: PostId) => {
      if (!actor) throw new Error('Actor not available');
      await actor.unlikePost(postId);
    },
    onSuccess: (_, postId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.post(postId.toString()) });
      queryClient.invalidateQueries({ queryKey: ['homeFeed'] });
      queryClient.invalidateQueries({ queryKey: ['globalFeed'] });
      queryClient.invalidateQueries({ queryKey: ['userPosts'] });
    },
  });
}

// Comments Queries
export function useGetPostComments(postId: string, offset: number = 0, limit: number = 20) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Comment[]>({
    queryKey: queryKeys.postComments(postId, offset),
    queryFn: async () => {
      if (!actor) return [];
      return actor.getPostComments(BigInt(postId), BigInt(offset), BigInt(limit));
    },
    enabled: !!actor && !actorFetching && !!postId,
  });
}

export function useAddComment() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ postId, content }: { postId: PostId; content: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addComment(postId, content);
    },
    onSuccess: (_, { postId }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.postComments(postId.toString(), 0) });
      queryClient.invalidateQueries({ queryKey: queryKeys.post(postId.toString()) });
      queryClient.invalidateQueries({ queryKey: ['homeFeed'] });
      queryClient.invalidateQueries({ queryKey: ['globalFeed'] });
      queryClient.invalidateQueries({ queryKey: ['userPosts'] });
    },
  });
}

// Enhanced search result type that includes the principal
export interface UserSearchResult extends UserProfile {
  principal: string;
}

// Search Queries
export function useSearchUsers(searchTerm: string, offset: number = 0, limit: number = 20) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<UserSearchResult[]>({
    queryKey: queryKeys.searchUsers(searchTerm, offset),
    queryFn: async () => {
      if (!actor || !searchTerm.trim()) return [];
      const profiles = await actor.searchUsers(searchTerm, BigInt(offset), BigInt(limit));
      
      // For each profile, we need to find the matching principal
      // We'll fetch posts and use the author field to map back to principals
      const allPosts = await actor.getGlobalFeed(BigInt(0), BigInt(100));
      
      // Create a map of handle -> principal from posts
      const handleToPrincipal = new Map<string, string>();
      for (const post of allPosts) {
        const authorProfile = await actor.getUserProfile(post.author);
        if (authorProfile) {
          handleToPrincipal.set(authorProfile.handle, post.author.toString());
        }
      }
      
      // Map profiles to include principal
      return profiles.map(profile => ({
        ...profile,
        principal: handleToPrincipal.get(profile.handle) || '',
      })).filter(result => result.principal !== '');
    },
    enabled: !!actor && !actorFetching && !!searchTerm.trim(),
  });
}

export function useSearchPosts(searchTerm: string, offset: number = 0, limit: number = 20) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Post[]>({
    queryKey: queryKeys.searchPosts(searchTerm, offset),
    queryFn: async () => {
      if (!actor || !searchTerm.trim()) return [];
      return actor.searchPosts(searchTerm, BigInt(offset), BigInt(limit));
    },
    enabled: !!actor && !actorFetching && !!searchTerm.trim(),
  });
}

// Direct Messaging Queries
export function useGetConversations() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<ConversationSummary[]>({
    queryKey: queryKeys.conversations,
    queryFn: async () => {
      if (!actor) return [];
      return actor.getConversations();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetMessages(participantId: string, offset: number = 0, limit: number = 50) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Message[]>({
    queryKey: queryKeys.messages(participantId, offset),
    queryFn: async () => {
      if (!actor) return [];
      const principal = Principal.fromText(participantId);
      return actor.getMessages(principal, BigInt(offset), BigInt(limit));
    },
    enabled: !!actor && !actorFetching && !!participantId,
  });
}

export function useSendMessage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ recipient, content }: { recipient: string; content: string }) => {
      if (!actor) throw new Error('Actor not available');
      const recipientPrincipal = Principal.fromText(recipient);
      return actor.sendMessage(recipientPrincipal, content);
    },
    onSuccess: (_, { recipient }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.conversations });
      queryClient.invalidateQueries({ queryKey: queryKeys.messages(recipient, 0) });
    },
  });
}
