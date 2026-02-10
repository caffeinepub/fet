import { useParams, Link } from '@tanstack/react-router';
import Avatar from '../../components/profile/Avatar';
import { useGetUserProfile } from '../../hooks/useQueries';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import { Users } from 'lucide-react';

export default function FollowersListPage() {
  const { userId } = useParams({ from: '/authenticated/profile/$userId/followers' });
  const { data: profile, isLoading } = useGetUserProfile(userId);

  if (isLoading) {
    return <LoadingState message="Loading followers..." />;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Followers</h1>
      <EmptyState
        icon={Users}
        title="No followers yet"
        description="When users follow this account, they'll appear here"
      />
    </div>
  );
}
