import { Link } from '@tanstack/react-router';
import { useGetUserProfile } from '../../hooks/useQueries';
import type { Post } from '../../backend';

interface PostResultCardProps {
  post: Post;
}

export default function PostResultCard({ post }: PostResultCardProps) {
  const { data: authorProfile } = useGetUserProfile(post.author.toString());

  return (
    <Link
      to={`/post/${post.id.toString()}`}
      className="block bg-card rounded-lg border overflow-hidden hover:border-foreground/20 transition-colors"
    >
      <div className="flex gap-3 p-3">
        {post.video && (
          <video
            src={post.video.getDirectURL()}
            className="w-20 h-20 object-cover rounded"
          />
        )}
        {!post.video && post.image && (
          <img
            src={post.image.getDirectURL()}
            alt={post.caption}
            className="w-20 h-20 object-cover rounded"
          />
        )}
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm mb-1">
            {authorProfile?.displayName || 'Loading...'}
          </p>
          <p className="text-sm text-muted-foreground line-clamp-2">{post.caption}</p>
          <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
            <span>{post.likesCount.toString()} likes</span>
            <span>{post.commentsCount.toString()} comments</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
