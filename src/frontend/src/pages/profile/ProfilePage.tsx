import { useParams } from '@tanstack/react-router';
import { useGetUserProfile, useGetUserPosts } from '../../hooks/useQueries';
import ProfileHeader from '../../components/profile/ProfileHeader';
import PostCard from '../../components/post/PostCard';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';
import { ImageIcon } from 'lucide-react';
import { useState } from 'react';
import CommentsSheet from '../../components/post/CommentsSheet';
import type { PostId } from '../../backend';

export default function ProfilePage() {
  const { userId } = useParams({ from: '/authenticated/profile/$userId' });
  const { data: profile, isLoading: profileLoading, error: profileError } = useGetUserProfile(userId);
  const { data: posts, isLoading: postsLoading } = useGetUserPosts(userId);
  const [selectedPostId, setSelectedPostId] = useState<PostId | null>(null);

  if (profileLoading) {
    return <LoadingState message="Loading profile..." />;
  }

  if (profileError) {
    return <ErrorState message="Failed to load profile" />;
  }

  if (!profile) {
    return (
      <EmptyState
        icon={ImageIcon}
        title="Profile not found"
        description="This user profile does not exist or has been removed"
      />
    );
  }

  return (
    <div className="space-y-8">
      <ProfileHeader userId={userId} profile={profile} />

      <div className="border-t pt-6">
        <h2 className="text-lg font-semibold mb-4">Posts</h2>
        {postsLoading ? (
          <LoadingState message="Loading posts..." />
        ) : posts && posts.length > 0 ? (
          <div className="space-y-6">
            {posts.map((post) => (
              <PostCard
                key={post.id.toString()}
                post={post}
                onCommentClick={() => setSelectedPostId(post.id)}
              />
            ))}
          </div>
        ) : (
          <EmptyState icon={ImageIcon} title="No posts yet" />
        )}
      </div>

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
