import { useState } from 'react';
import { ImagePlus, Loader2, X } from 'lucide-react';
import { db as base44 } from '@/api/localClient';
import { Image } from '@/components/ui/image';

export default function ImageUploader({ images = [], onChange, multiple = true }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFiles = async (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    setUploading(true);
    setError('');
    try {
      const uploaded = [];
      for (const file of files) {
        const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
        uploaded.push(file_url);
      }
      onChange(multiple ? [...images, ...uploaded] : uploaded.slice(0, 1));
    } catch (err) {
      setError(err.message || 'Upload failed.');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const remove = (url) => onChange(images.filter((image) => image !== url));

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {images.map((url) => (
          <div key={url} className="group relative h-20 w-20 border border-border bg-secondary">
            <Image src={url} alt="Upload" className="h-full w-full" />
            <button
              type="button"
              onClick={() => remove(url)}
              className="absolute right-0 top-0 bg-background/90 p-0.5 text-muted-foreground hover:text-destructive"
              aria-label="Remove image"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}

        <label className="flex h-20 w-20 cursor-pointer flex-col items-center justify-center gap-1 border border-dashed border-border text-muted-foreground hover:border-primary hover:text-primary">
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" strokeWidth={1.5} />}
          <span className="font-mono text-[8px] uppercase tracking-[0.1em]">{uploading ? 'Uploading' : 'Add'}</span>
          <input type="file" accept="image/*" multiple={multiple} className="hidden" onChange={handleFiles} disabled={uploading} />
        </label>
      </div>
      <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
        Stored publicly — anyone with the link can open product photos
      </p>
      {error && <p className="mt-2 text-xs text-destructive">{error}</p>}
    </div>
  );
}