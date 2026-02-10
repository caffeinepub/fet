import { cn } from '../../lib/utils';

interface WordmarkProps {
  className?: string;
}

export default function Wordmark({ className }: WordmarkProps) {
  return (
    <img
      src="/assets/generated/fet-wordmark.dim_512x256.png"
      alt="FET"
      className={cn('object-contain', className)}
    />
  );
}
