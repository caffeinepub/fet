import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Button } from '../../components/ui/button';
import { Textarea } from '../../components/ui/textarea';
import { Label } from '../../components/ui/label';
import ImagePicker from '../../components/post/ImagePicker';
import VideoPicker from '../../components/post/VideoPicker';
import { useCreatePost } from '../../hooks/useQueries';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { ExternalBlob } from '../../backend';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';

export default function CreatePostPage() {
  const navigate = useNavigate();
  const [caption, setCaption] = useState('');
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string>('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const createPostMutation = useCreatePost();

  const handleImageSelect = (file: File) => {
    setImageFile(file);
    setVideoFile(null);
    setVideoPreview('');
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleImageRemove = () => {
    setImageFile(null);
    setImagePreview('');
  };

  const handleVideoSelect = (file: File) => {
    setVideoFile(file);
    setImageFile(null);
    setImagePreview('');
    const reader = new FileReader();
    reader.onloadend = () => {
      setVideoPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleVideoRemove = () => {
    setVideoFile(null);
    setVideoPreview('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!imageFile && !videoFile && !caption.trim()) {
      toast.error('Please add an image, video, or caption');
      return;
    }

    try {
      let imageBlob: ExternalBlob | null = null;
      let videoBlob: ExternalBlob | null = null;

      if (imageFile) {
        const arrayBuffer = await imageFile.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        imageBlob = ExternalBlob.fromBytes(uint8Array).withUploadProgress((percentage) => {
          setUploadProgress(percentage);
        });
      }

      if (videoFile) {
        const arrayBuffer = await videoFile.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        videoBlob = ExternalBlob.fromBytes(uint8Array).withUploadProgress((percentage) => {
          setUploadProgress(percentage);
        });
      }

      await createPostMutation.mutateAsync({
        caption: caption.trim(),
        image: imageBlob,
        video: videoBlob,
      });

      toast.success('Post created successfully!');
      navigate({ to: '/' });
    } catch (error) {
      toast.error('Failed to create post');
    }
  };

  return (
    <div className="max-w-lg mx-auto">
      <h1 className="text-2xl font-bold mb-6">Create Post</h1>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <Label>Media</Label>
          <Tabs value={mediaType} onValueChange={(value) => setMediaType(value as 'image' | 'video')}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="image">Image</TabsTrigger>
              <TabsTrigger value="video">Video</TabsTrigger>
            </TabsList>
            <TabsContent value="image" className="mt-4">
              <ImagePicker
                onImageSelect={handleImageSelect}
                onImageRemove={handleImageRemove}
                previewUrl={imagePreview}
              />
            </TabsContent>
            <TabsContent value="video" className="mt-4">
              <VideoPicker
                onVideoSelect={handleVideoSelect}
                onVideoRemove={handleVideoRemove}
                previewUrl={videoPreview}
              />
            </TabsContent>
          </Tabs>
          {uploadProgress > 0 && uploadProgress < 100 && (
            <p className="text-sm text-muted-foreground">Uploading: {uploadProgress}%</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="caption">Caption</Label>
          <Textarea
            id="caption"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Write a caption..."
            rows={4}
          />
        </div>

        <div className="flex gap-3">
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={() => navigate({ to: '/' })}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            className="flex-1"
            disabled={createPostMutation.isPending || (!imageFile && !videoFile && !caption.trim())}
          >
            {createPostMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Post
          </Button>
        </div>
      </form>
    </div>
  );
}
