import { useState } from 'react';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useGetHomeFeed, useGetGlobalFeed } from '../../hooks/useQueries';
import PostCard from '../../components/post/PostCard';
import CommentsSheet from '../../components/post/CommentsSheet';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';
import { Button } from '../../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { Home, Globe } from 'lucide-react';
import type { PostId } from '../../backend';

export default function FeedPage() {
  const { identity } = useInternetIdentity();
  const userId = identity?.getPrincipal().toString() || '';
  const [followedOffset, setFollowedOffset] = useState(0);
  const [globalOffset, setGlobalOffset] = useState(0);
  const [selectedPostId, setSelectedPostId] = useState<PostId | null>(null);
  const [activeTab, setActiveTab] = useState<'followed' | 'global'>('followed');

  const { data: followedPosts, isLoading: followedLoading, error: followedError, refetch: refetchFollowed } = useGetHomeFeed(userId, followedOffset, 10);
  const { data: globalPosts, isLoading: globalLoading, error: globalError, refetch: refetchGlobal } = useGetGlobalFeed(globalOffset, 10);

  const handleTabChange = (value: string) => {
    setActiveTab(value as 'followed' | 'global');
    // Reset offsets when switching tabs
    if (value === 'followed') {
      setFollowedOffset(0);
    } else {
      setGlobalOffset(0);
    }
  };

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="followed" className="flex items-center gap-2">
            <Home className="h-4 w-4" />
            Following
          </TabsTrigger>
          <TabsTrigger value="global" className="flex items-center gap-2">
            <Globe className="h-4 w-4" />
            Global
          </TabsTrigger>
        </TabsList>

        <TabsContent value="followed" className="mt-6 space-y-6">
          {followedLoading ? (
            <LoadingState message="Loading your feed..." />
          ) : followedError ? (
            <ErrorState message="Failed to load feed" onRetry={() => refetchFollowed()} />
          ) : !followedPosts || followedPosts.length === 0 ? (
            <EmptyState
              icon={Home}
              title="Your feed is empty"
              description="Follow other users to see their posts here"
            />
          ) : (
            <>
              {followedPosts.map((post) => (
                <PostCard
                  key={post.id.toString()}
                  post={post}
                  onCommentClick={() => setSelectedPostId(post.id)}
                />
              ))}

              {followedPosts.length >= 10 && (
                <div className="flex justify-center">
                  <Button onClick={() => setFollowedOffset(followedOffset + 10)} variant="outline">
                    Load More
                  </Button>
                </div>
              )}
            </>
          )}
        </TabsContent>

        <TabsContent value="global" className="mt-6 space-y-6">
          {globalLoading ? (
            <LoadingState message="Loading global feed..." />
          ) : globalError ? (
            <ErrorState message="Failed to load global feed" onRetry={() => refetchGlobal()} />
          ) : !globalPosts || globalPosts.length === 0 ? (
            <EmptyState
              icon={Globe}
              title="No posts yet"
              description="Be the first to create a post!"
            />
          ) : (
            <>
              {globalPosts.map((post) => (
                <PostCard
                  key={post.id.toString()}
                  post={post}
                  onCommentClick={() => setSelectedPostId(post.id)}
                />
              ))}

              {globalPosts.length >= 10 && (
                <div className="flex justify-center">
                  <Button onClick={() => setGlobalOffset(globalOffset + 10)} variant="outline">
                    Load More
                  </Button>
                </div>
              )}
            </>
          )}
        </TabsContent>
      </Tabs>

      {selectedPostId && (
        <CommentsSheet
          postId={selectedPostId}
          open={!!selectedPostId}
          onOpenChange={(open) => !open && setSelectedPostId(null)}
        />
      )}
    </div>
  );
}
