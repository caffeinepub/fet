import { Button } from '../ui/button';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useIsFollowing, useFollow, useUnfollow } from '../../hooks/useQueries';
import { Loader2 } from 'lucide-react';

interface FollowButtonProps {
  userId: string;
}

export default function FollowButton({ userId }: FollowButtonProps) {
  const { identity } = useInternetIdentity();
  const currentUserId = identity?.getPrincipal().toString() || '';

  const { data: isFollowing, isLoading: isCheckingFollow } = useIsFollowing(currentUserId, userId);
  const followMutation = useFollow();
  const unfollowMutation = useUnfollow();

  const isLoading = isCheckingFollow || followMutation.isPending || unfollowMutation.isPending;

  const handleClick = () => {
    if (isFollowing) {
      unfollowMutation.mutate(userId);
    } else {
      followMutation.mutate(userId);
    }
  };

  if (currentUserId === userId) {
    return null;
  }

  return (
    <Button
      onClick={handleClick}
      disabled={isLoading}
      variant={isFollowing ? 'outline' : 'default'}
      size="sm"
      className="w-full"
    >
      {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      {isFollowing ? 'Unfollow' : 'Follow'}
    </Button>
  );
}
