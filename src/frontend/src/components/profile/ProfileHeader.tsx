import { Link } from '@tanstack/react-router';
import Avatar from './Avatar';
import FollowButton from './FollowButton';
import { Button } from '../ui/button';
import type { UserProfile } from '../../backend';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { MessageCircle } from 'lucide-react';

interface ProfileHeaderProps {
  userId: string;
  profile: UserProfile;
}

export default function ProfileHeader({ userId, profile }: ProfileHeaderProps) {
  const { identity } = useInternetIdentity();
  const currentUserId = identity?.getPrincipal().toString();
  const isOwnProfile = currentUserId === userId;

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-6">
        <Avatar avatar={profile.avatar} displayName={profile.displayName} className="h-20 w-20 md:h-24 md:w-24" />
        <div className="flex-1 space-y-4">
          <div>
            <h1 className="text-xl font-semibold">{profile.displayName}</h1>
            <p className="text-sm text-muted-foreground">@{profile.handle}</p>
          </div>
          {isOwnProfile ? (
            <Link to="/profile/edit">
              <Button variant="outline" size="sm" className="w-full">
                Edit Profile
              </Button>
            </Link>
          ) : (
            <div className="flex gap-2">
              <FollowButton userId={userId} />
              <Link to={`/messages/${userId}`}>
                <Button variant="outline" size="sm">
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Message
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>

      {profile.bio && <p className="text-sm">{profile.bio}</p>}

      <div className="flex gap-6 text-sm">
        <Link
          to={`/profile/${userId}/followers`}
          className="hover:underline"
        >
          <span className="font-semibold">{profile.followersCount.toString()}</span>{' '}
          <span className="text-muted-foreground">followers</span>
        </Link>
        <Link
          to={`/profile/${userId}/following`}
          className="hover:underline"
        >
          <span className="font-semibold">{profile.followingCount.toString()}</span>{' '}
          <span className="text-muted-foreground">following</span>
        </Link>
        <div>
          <span className="font-semibold">{profile.postsCount.toString()}</span>{' '}
          <span className="text-muted-foreground">posts</span>
        </div>
      </div>
    </div>
  );
}
