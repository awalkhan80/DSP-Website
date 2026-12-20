import React, { useRef, useState } from 'react';
import { CURATED_PHOTO_PRESETS } from '../../data/pageMediaDefaults';
import { MaterialIcon } from '../icons/MaterialIcon';
import { uploadAdminImage } from './mediaUploadHelper';

interface PhotoSlotEditorProps {
  label: string;
  sublabel?: string;
  imageUrl: string;
  onChangeImage: (url: string) => void;
  altText?: string;
  onChangeAltText?: (alt: string) => void;
  defaultUrl?: string;
  aspectClass?: string;
  onNotify?: (msg: string) => void;
  compact?: boolean;
}

export const PhotoSlotEditor: React.FC<PhotoSlotEditorProps> = ({
  label,
  sublabel,
  imageUrl,
  onChangeImage,
  altText,
  onChangeAltText,
  defaultUrl,
  aspectClass = 'h-40',
  onNotify,
  compact = false,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [showPresets, setShowPresets] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setIsUploading(true);
    try {
      const uploadedUrl = await uploadAdminImage(file);
      onChangeImage(uploadedUrl);
      onNotify?.(`Uploaded new photo for "${label}".`);
    } catch (err: any) {
      onNotify?.(err?.message || 'Could not upload image.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="bg-[#1B1712] rounded-xl border border-[#2E2820] p-3.5 sm:p-4 flex flex-col gap-3">
      {/* Header Row */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h4 className="text-xs sm:text-sm font-bold text-[#EDE6DA] truncate">{label}</h4>
          {sublabel && <p className="text-[11px] text-[#B8AB98] mt-0.5 truncate">{sublabel}</p>}
        </div>
        {defaultUrl && imageUrl !== defaultUrl && (
          <button
            type="button"
            onClick={() => {
              onChangeImage(defaultUrl);
              onNotify?.(`Reset "${label}" to default photo.`);
            }}
            className="text-[11px] font-semibold text-[#C9A24B] hover:underline shrink-0 cursor-pointer flex items-center gap-1"
            title="Reset to default photo"
          >
            <MaterialIcon name="restart_alt" className="text-[14px]" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Live Preview */}
      <div className={`relative w-full ${aspectClass} rounded-lg overflow-hidden bg-[#1B1712] border border-[#2E2820] group`}>
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={altText || label}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={(e) => {
              if (defaultUrl && (e.currentTarget as HTMLImageElement).src !== defaultUrl) {
                (e.currentTarget as HTMLImageElement).src = defaultUrl;
              }
            }}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-[#B8AB98]/60 gap-1">
            <MaterialIcon name="image" className="text-[28px]" />
            <span className="text-xs">No image URL set</span>
          </div>
        )}

        {/* Quick Upload Overlay Action */}
        <div className="absolute bottom-2 right-2 flex items-center gap-1.5">
          <button
            type="button"
            disabled={isUploading}
            onClick={() => fileRef.current?.click()}
            className="px-2.5 py-1.5 rounded-lg bg-[#171410]/95 hover:bg-[#211B14] text-[#EDE6DA] border border-[#2E2820] text-[11px] font-bold shadow-sm flex items-center gap-1 cursor-pointer disabled:opacity-60"
          >
            <MaterialIcon name={isUploading ? 'hourglass_top' : 'upload'} className="text-[15px] text-[#C9A24B]" />
            <span>{isUploading ? 'Uploading...' : 'Upload Photo'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowPresets((v) => !v)}
            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold shadow-sm flex items-center gap-1 cursor-pointer border ${
              showPresets
                ? 'bg-[#8A6D2F] text-white border-[#C9A24B]'
                : 'bg-[#171410]/95 hover:bg-[#211B14] text-[#EDE6DA] border-[#2E2820]'
            }`}
          >
            <MaterialIcon name="photo_library" className="text-[15px]" />
            <span className="hidden sm:inline">Presets</span>
          </button>
        </div>
      </div>

      {/* URL Input */}
      <div className="flex flex-col gap-1">
        <label className="text-[10px] font-bold uppercase tracking-wider text-[#B8AB98]">
          Photo URL or Uploaded Path
        </label>
        <div className="relative">
          <MaterialIcon name="link" className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#B8AB98] text-[15px]" />
          <input
            type="text"
            value={imageUrl}
            onChange={(e) => onChangeImage(e.target.value)}
            placeholder="https://... or /uploads/..."
            className="w-full pl-8 pr-8 py-2 rounded-lg bg-[#1B1712] text-xs text-[#EDE6DA] border border-[#2E2820] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
          />
          {imageUrl && (
            <button
              type="button"
              onClick={() => onChangeImage('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[#B8AB98] hover:text-red-400 p-0.5 cursor-pointer"
              title="Clear URL"
            >
              <MaterialIcon name="close" className="text-[15px]" />
            </button>
          )}
        </div>
      </div>

      {/* Alt Text Input if supported */}
      {onChangeAltText !== undefined && (
        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-bold uppercase tracking-wider text-[#B8AB98]">
            SEO Alt Description
          </label>
          <input
            type="text"
            value={altText || ''}
            onChange={(e) => onChangeAltText(e.target.value)}
            placeholder="Describe what appears in the photo for accessibility & SEO"
            className="w-full px-3 py-1.5 rounded-lg bg-[#1B1712] text-xs text-[#EDE6DA] border border-[#2E2820] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A24B]"
          />
        </div>
      )}

      {/* Expandable Curated Photo Picker */}
      {showPresets && (
        <div className="pt-2 border-t border-[#2E2820] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#C9A24B]">
              Curated Dubai Library ({CURATED_PHOTO_PRESETS.length})
            </span>
            <button
              type="button"
              onClick={() => setShowPresets(false)}
              className="text-[10px] font-semibold text-[#B8AB98] hover:text-[#EDE6DA] cursor-pointer"
            >
              Hide
            </button>
          </div>
          <div className={`grid ${compact ? 'grid-cols-3' : 'grid-cols-3 sm:grid-cols-5'} gap-2 max-h-48 overflow-y-auto pr-1`}>
            {CURATED_PHOTO_PRESETS.map((preset) => {
              const isSelected = imageUrl === preset.url;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    onChangeImage(preset.url);
                    setShowPresets(false);
                    onNotify?.(`Applied "${preset.label}" to "${label}".`);
                  }}
                  className={`group relative rounded-lg overflow-hidden border text-left cursor-pointer transition-all ${
                    isSelected ? 'border-[#C9A24B] ring-2 ring-[#C9A24B]' : 'border-[#2E2820] hover:border-[#C9A24B]'
                  }`}
                >
                  <img src={preset.url} alt={preset.label} className="w-full h-14 object-cover" loading="lazy" />
                  <div className="px-1.5 py-1 bg-[#171410] text-[10px] font-semibold text-[#EDE6DA] truncate">
                    {preset.label}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
};
