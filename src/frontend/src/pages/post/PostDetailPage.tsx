import { useState } from 'react';
import { useParams } from '@tanstack/react-router';
import { useGetPost } from '../../hooks/useQueries';
import PostCard from '../../components/post/PostCard';
import CommentsSheet from '../../components/post/CommentsSheet';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';

export default function PostDetailPage() {
  const { postId } = useParams({ from: '/authenticated/post/$postId' });
  const { data: post, isLoading, error } = useGetPost(postId);
  const [commentsOpen, setCommentsOpen] = useState(false);

  if (isLoading) {
    return <LoadingState message="Loading post..." />;
  }

  if (error || !post) {
    return <ErrorState message="Failed to load post" />;
  }

  return (
    <div>
      <PostCard post={post} onCommentClick={() => setCommentsOpen(true)} />
      <CommentsSheet
        postId={post.id}
        open={commentsOpen}
        onOpenChange={setCommentsOpen}
      />
    </div>
  );
}
