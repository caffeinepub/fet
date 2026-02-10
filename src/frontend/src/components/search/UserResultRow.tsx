import { Link } from '@tanstack/react-router';
import Avatar from '../profile/Avatar';
import type { UserSearchResult } from '../../hooks/useQueries';

interface UserResultRowProps {
  userResult: UserSearchResult;
}

export default function UserResultRow({ userResult }: UserResultRowProps) {
  return (
    <Link
      to={`/profile/${userResult.principal}`}
      className="flex items-center gap-3 p-3 rounded-lg hover:bg-accent transition-colors"
    >
      <Avatar avatar={userResult.avatar} displayName={userResult.displayName} className="h-12 w-12" />
      <div className="flex-1 min-w-0">
        <p className="font-semibold truncate">{userResult.displayName}</p>
        <p className="text-sm text-muted-foreground truncate">@{userResult.handle}</p>
        {userResult.bio && (
          <p className="text-sm text-muted-foreground truncate mt-1">{userResult.bio}</p>
        )}
      </div>
    </Link>
  );
}
