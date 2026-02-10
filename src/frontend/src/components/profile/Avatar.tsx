import { Avatar as UIAvatar, AvatarImage, AvatarFallback } from '../ui/avatar';
import { cn } from '../../lib/utils';
import type { ExternalBlob } from '../../backend';

interface AvatarProps {
  avatar?: ExternalBlob;
  displayName?: string;
  className?: string;
}

export default function Avatar({ avatar, displayName, className }: AvatarProps) {
  const avatarUrl = avatar?.getDirectURL() || '/assets/generated/default-avatar.dim_256x256.png';
  const initials = displayName
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || '?';

  return (
    <UIAvatar className={cn('', className)}>
      <AvatarImage src={avatarUrl} alt={displayName || 'User avatar'} />
      <AvatarFallback>{initials}</AvatarFallback>
    </UIAvatar>
  );
}
