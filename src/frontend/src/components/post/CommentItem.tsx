import { Link } from '@tanstack/react-router';
import Avatar from '../profile/Avatar';
import { useGetUserProfile } from '../../hooks/useQueries';
import { formatDistanceToNow } from 'date-fns';
import type { Comment } from '../../backend';

interface CommentItemProps {
  comment: Comment;
}

export default function CommentItem({ comment }: CommentItemProps) {
  const { data: authorProfile } = useGetUserProfile(comment.author.toString());
  const timestamp = new Date(Number(comment.timestamp) / 1000000);

  return (
    <div className="flex gap-3">
      <Link to={`/profile/${comment.author.toString()}`}>
        <Avatar
          avatar={authorProfile?.avatar}
          displayName={authorProfile?.displayName}
          className="h-8 w-8"
        />
      </Link>
      <div className="flex-1 space-y-1">
        <div className="flex items-center gap-2">
          <Link
            to={`/profile/${comment.author.toString()}`}
            className="font-semibold text-sm hover:underline"
          >
            {authorProfile?.displayName || 'Loading...'}
          </Link>
          <span className="text-xs text-muted-foreground">
            {formatDistanceToNow(timestamp, { addSuffix: true })}
          </span>
        </div>
        <p className="text-sm">{comment.content}</p>
      </div>
    </div>
  );
}
