import { useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '../ui/sheet';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { ScrollArea } from '../ui/scroll-area';
import CommentItem from './CommentItem';
import { useGetPostComments, useAddComment } from '../../hooks/useQueries';
import { Loader2 } from 'lucide-react';
import type { PostId } from '../../backend';

interface CommentsSheetProps {
  postId: PostId;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function CommentsSheet({ postId, open, onOpenChange }: CommentsSheetProps) {
  const [commentText, setCommentText] = useState('');
  const { data: comments, isLoading } = useGetPostComments(postId.toString());
  const addCommentMutation = useAddComment();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    await addCommentMutation.mutateAsync({
      postId,
      content: commentText.trim(),
    });
    setCommentText('');
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-[80vh]">
        <SheetHeader>
          <SheetTitle>Comments</SheetTitle>
        </SheetHeader>

        <div className="flex flex-col h-[calc(100%-4rem)] mt-4">
          <ScrollArea className="flex-1 pr-4">
            {isLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : comments && comments.length > 0 ? (
              <div className="space-y-4">
                {comments.map((comment) => (
                  <CommentItem key={comment.id.toString()} comment={comment} />
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">No comments yet</p>
            )}
          </ScrollArea>

          <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
            <Textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Add a comment..."
              className="flex-1 min-h-[60px]"
            />
            <Button
              type="submit"
              disabled={!commentText.trim() || addCommentMutation.isPending}
            >
              {addCommentMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                'Post'
              )}
            </Button>
          </form>
        </div>
      </SheetContent>
    </Sheet>
  );
}
