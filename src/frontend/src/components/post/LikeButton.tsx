import { Button } from '../ui/button';
import { Heart } from 'lucide-react';
import { useLikePost, useUnlikePost } from '../../hooks/useQueries';
import { useState } from 'react';
import type { PostId } from '../../backend';

interface LikeButtonProps {
  postId: PostId;
  likesCount: number;
}

export default function LikeButton({ postId, likesCount }: LikeButtonProps) {
  const [isLiked, setIsLiked] = useState(false);
  const likeMutation = useLikePost();
  const unlikeMutation = useUnlikePost();

  const isLoading = likeMutation.isPending || unlikeMutation.isPending;

  const handleClick = () => {
    if (isLiked) {
      unlikeMutation.mutate(postId);
      setIsLiked(false);
    } else {
      likeMutation.mutate(postId);
      setIsLiked(true);
    }
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      className="gap-2 px-2"
      onClick={handleClick}
      disabled={isLoading}
    >
      <Heart className={`h-5 w-5 ${isLiked ? 'fill-current text-red-500' : ''}`} />
      <span className="text-sm">{likesCount}</span>
    </Button>
  );
}
