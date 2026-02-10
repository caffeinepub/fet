import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from '@tanstack/react-router';
import { ArrowLeft, Send } from 'lucide-react';
import { useGetMessages, useSendMessage, useGetUserProfile } from '../../hooks/useQueries';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';
import Avatar from '../../components/profile/Avatar';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';

export default function ConversationPage() {
  const { userId } = useParams({ from: '/authenticated/messages/$userId' });
  const { identity } = useInternetIdentity();
  const currentUserId = identity?.getPrincipal().toString();
  
  const { data: messages, isLoading, error, refetch } = useGetMessages(userId);
  const { data: otherUserProfile } = useGetUserProfile(userId);
  const sendMessageMutation = useSendMessage();
  
  const [messageText, setMessageText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!messageText.trim()) return;

    try {
      await sendMessageMutation.mutateAsync({
        recipient: userId,
        content: messageText.trim(),
      });
      setMessageText('');
    } catch (error) {
      toast.error('Failed to send message');
    }
  };

  if (isLoading) {
    return <LoadingState message="Loading messages..." />;
  }

  if (error) {
    return <ErrorState message="Failed to load messages" onRetry={refetch} />;
  }

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] md:h-screen">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b bg-background sticky top-0 z-10">
        <Link to="/messages">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        {otherUserProfile && (
          <>
            <Avatar avatar={otherUserProfile.avatar} displayName={otherUserProfile.displayName} className="h-10 w-10" />
            <div className="flex-1 min-w-0">
              <Link to={`/profile/${userId}`} className="hover:underline">
                <h2 className="font-semibold truncate">{otherUserProfile.displayName}</h2>
              </Link>
              <p className="text-xs text-muted-foreground">@{otherUserProfile.handle}</p>
            </div>
          </>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {!messages || messages.length === 0 ? (
          <EmptyState
            icon={Send}
            title="No messages yet"
            description="Start the conversation by sending a message below."
          />
        ) : (
          <>
            {messages.map((message) => {
              const isOwnMessage = message.sender.toString() === currentUserId;
              const timeAgo = formatDistanceToNow(Number(message.timestamp) / 1000000, { addSuffix: true });

              return (
                <div
                  key={message.id.toString()}
                  className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[70%] rounded-2xl px-4 py-2 ${
                      isOwnMessage
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted'
                    }`}
                  >
                    <p className="text-sm break-words">{message.content}</p>
                    <p
                      className={`text-xs mt-1 ${
                        isOwnMessage ? 'text-primary-foreground/70' : 'text-muted-foreground'
                      }`}
                    >
                      {timeAgo}
                    </p>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Input */}
      <form onSubmit={handleSendMessage} className="border-t bg-background p-4">
        <div className="flex gap-2">
          <Input
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            placeholder="Type a message..."
            disabled={sendMessageMutation.isPending}
            className="flex-1"
          />
          <Button
            type="submit"
            disabled={!messageText.trim() || sendMessageMutation.isPending}
            size="icon"
          >
            {sendMessageMutation.isPending ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-background border-t-transparent" />
            ) : (
              <Send className="h-5 w-5" />
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
