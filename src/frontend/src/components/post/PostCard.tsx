import { Link } from '@tanstack/react-router';
import Avatar from '../profile/Avatar';
import LikeButton from './LikeButton';
import { Button } from '../ui/button';
import { MessageCircle } from 'lucide-react';
import type { Post } from '../../backend';
import { useGetUserProfile } from '../../hooks/useQueries';
import { formatDistanceToNow } from 'date-fns';

interface PostCardProps {
  post: Post;
  onCommentClick?: () => void;
}

export default function PostCard({ post, onCommentClick }: PostCardProps) {
  const { data: authorProfile } = useGetUserProfile(post.author.toString());
  const timestamp = new Date(Number(post.timestamp) / 1000000);

  return (
    <article className="bg-card rounded-lg border overflow-hidden">
      <div className="p-4 flex items-center gap-3">
        <Link to={`/profile/${post.author.toString()}`}>
          <Avatar
            avatar={authorProfile?.avatar}
            displayName={authorProfile?.displayName}
            className="h-10 w-10"
          />
        </Link>
        <div className="flex-1 min-w-0">
          <Link
            to={`/profile/${post.author.toString()}`}
            className="font-semibold text-sm hover:underline"
          >
            {authorProfile?.displayName || 'Loading...'}
          </Link>
          <p className="text-xs text-muted-foreground">
            {formatDistanceToNow(timestamp, { addSuffix: true })}
          </p>
        </div>
      </div>

      {post.video && (
        <Link to={`/post/${post.id.toString()}`}>
          <video
            src={post.video.getDirectURL()}
            controls
            className="w-full aspect-video object-cover"
          />
        </Link>
      )}

      {!post.video && post.image && (
        <Link to={`/post/${post.id.toString()}`}>
          <img
            src={post.image.getDirectURL()}
            alt={post.caption}
            className="w-full aspect-square object-cover"
          />
        </Link>
      )}

      <div className="p-4 space-y-3">
        <div className="flex items-center gap-4">
          <LikeButton postId={post.id} likesCount={Number(post.likesCount)} />
          <Button
            variant="ghost"
            size="sm"
            className="gap-2 px-2"
            onClick={onCommentClick}
          >
            <MessageCircle className="h-5 w-5" />
            <span className="text-sm">{post.commentsCount.toString()}</span>
          </Button>
        </div>

        {post.caption && (
          <p className="text-sm">
            <Link
              to={`/profile/${post.author.toString()}`}
              className="font-semibold hover:underline mr-2"
            >
              {authorProfile?.displayName}
            </Link>
            {post.caption}
          </p>
        )}
      </div>
    </article>
  );
}
