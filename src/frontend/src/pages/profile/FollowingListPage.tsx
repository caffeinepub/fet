import { useParams } from '@tanstack/react-router';
import { useGetUserProfile } from '../../hooks/useQueries';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import { Users } from 'lucide-react';

export default function FollowingListPage() {
  const { userId } = useParams({ from: '/authenticated/profile/$userId/following' });
  const { data: profile, isLoading } = useGetUserProfile(userId);

  if (isLoading) {
    return <LoadingState message="Loading following..." />;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Following</h1>
      <EmptyState
        icon={Users}
        title="Not following anyone yet"
        description="When this user follows others, they'll appear here"
      />
    </div>
  );
}
