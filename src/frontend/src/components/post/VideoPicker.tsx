import { useRef, useState } from 'react';
import { Button } from '../ui/button';
import { Upload, X } from 'lucide-react';
import { cn } from '../../lib/utils';

interface VideoPickerProps {
  onVideoSelect: (file: File) => void;
  onVideoRemove: () => void;
  previewUrl?: string;
  className?: string;
}

export default function VideoPicker({
  onVideoSelect,
  onVideoRemove,
  previewUrl,
  className,
}: VideoPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string>('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');

    // Validate file type
    if (!file.type.startsWith('video/')) {
      setError('Please select a video file');
      return;
    }

    // Validate file size (max 50MB for videos)
    if (file.size > 50 * 1024 * 1024) {
      setError('Video must be less than 50MB');
      return;
    }

    onVideoSelect(file);
  };

  return (
    <div className={cn('space-y-2', className)}>
      {previewUrl ? (
        <div className="relative aspect-video rounded-lg overflow-hidden border">
          <video
            src={previewUrl}
            controls
            className="w-full h-full object-cover"
          />
          <Button
            type="button"
            variant="destructive"
            size="icon"
            className="absolute top-2 right-2"
            onClick={onVideoRemove}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="w-full aspect-video rounded-lg border-2 border-dashed border-muted-foreground/25 hover:border-muted-foreground/50 transition-colors flex flex-col items-center justify-center gap-2 text-muted-foreground hover:text-foreground"
        >
          <Upload className="h-8 w-8" />
          <span className="text-sm font-medium">Upload Video</span>
          <span className="text-xs">Max 50MB</span>
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="video/*"
        onChange={handleFileChange}
        className="hidden"
      />
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
