import { useRef, useState } from 'react';
import { Button } from '../ui/button';
import { Upload, X } from 'lucide-react';
import { cn } from '../../lib/utils';

interface ImagePickerProps {
  onImageSelect: (file: File) => void;
  onImageRemove: () => void;
  previewUrl?: string;
  className?: string;
}

export default function ImagePicker({
  onImageSelect,
  onImageRemove,
  previewUrl,
  className,
}: ImagePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string>('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be less than 5MB');
      return;
    }

    onImageSelect(file);
  };

  return (
    <div className={cn('space-y-2', className)}>
      {previewUrl ? (
        <div className="relative aspect-square rounded-lg overflow-hidden border">
          <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
          <Button
            type="button"
            variant="destructive"
            size="icon"
            className="absolute top-2 right-2"
            onClick={onImageRemove}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="w-full aspect-square rounded-lg border-2 border-dashed border-muted-foreground/25 hover:border-muted-foreground/50 transition-colors flex flex-col items-center justify-center gap-2 text-muted-foreground hover:text-foreground"
        >
          <Upload className="h-8 w-8" />
          <span className="text-sm font-medium">Upload Image</span>
          <span className="text-xs">Max 5MB</span>
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
