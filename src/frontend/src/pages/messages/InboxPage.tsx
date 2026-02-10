import { Link } from '@tanstack/react-router';
import { MessageCircle } from 'lucide-react';
import { useGetConversations, useGetUserProfile } from '../../hooks/useQueries';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';
import Avatar from '../../components/profile/Avatar';
import { formatDistanceToNow } from 'date-fns';

export default function InboxPage() {
  const { data: conversations, isLoading, error, refetch } = useGetConversations();

  if (isLoading) {
    return <LoadingState message="Loading conversations..." />;
  }

  if (error) {
    return <ErrorState message="Failed to load conversations" onRetry={refetch} />;
  }

  if (!conversations || conversations.length === 0) {
    return (
      <EmptyState
        icon={MessageCircle}
        title="No messages yet"
        description="Start a conversation by visiting someone's profile and clicking the Message button."
      />
    );
  }

  return (
    <div className="space-y-1">
      <h1 className="text-2xl font-bold px-4 py-4">Messages</h1>
      <div className="divide-y">
        {conversations.map((conversation) => (
          <ConversationRow
            key={conversation.id}
            participantId={conversation.participant.toString()}
            lastMessage={conversation.lastMessage}
          />
        ))}
      </div>
    </div>
  );
}

interface ConversationRowProps {
  participantId: string;
  lastMessage?: {
    content: string;
    timestamp: bigint;
    sender: { toString: () => string };
  };
}

function ConversationRow({ participantId, lastMessage }: ConversationRowProps) {
  const { data: profile } = useGetUserProfile(participantId);

  if (!profile) {
    return null;
  }

  const timeAgo = lastMessage
    ? formatDistanceToNow(Number(lastMessage.timestamp) / 1000000, { addSuffix: true })
    : '';

  return (
    <Link
      to={`/messages/${participantId}`}
      className="flex items-center gap-3 px-4 py-3 hover:bg-muted/50 transition-colors"
    >
      <Avatar avatar={profile.avatar} displayName={profile.displayName} className="h-12 w-12" />
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-semibold truncate">{profile.displayName}</h3>
          {timeAgo && <span className="text-xs text-muted-foreground flex-shrink-0">{timeAgo}</span>}
        </div>
        {lastMessage && (
          <p className="text-sm text-muted-foreground truncate">{lastMessage.content}</p>
        )}
      </div>
    </Link>
  );
}
