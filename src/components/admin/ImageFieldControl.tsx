import React, { useRef, useState } from 'react';
import { Upload, Link as LinkIcon } from 'lucide-react';
import { compressImageFile } from '../../utils/imageUpload';
import { ResilientImage } from '../ResilientImage';

interface ImageFieldControlProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  aspectClass?: string;
  helperText?: string;
  id: string;
}

export function ImageFieldControl({
  label,
  value,
  onChange,
  aspectClass = 'aspect-[16/10]',
  helperText,
  id,
}: ImageFieldControlProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      const compressed = await compressImageFile(file);
      onChange(compressed);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'تعذر رفع الصورة');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-bold text-[#26160E]">
          {label}
        </label>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2E1A11] text-[#FAF3EA] text-xs font-semibold hover:bg-[#422619] transition-colors disabled:opacity-60 cursor-pointer whitespace-nowrap"
        >
          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{uploading ? 'جارٍ المعالجة...' : 'رفع صورة من الجهاز'}</span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
          aria-label={`رفع صورة لـ ${label}`}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
        <div
          className={`sm:col-span-4 rounded-xl overflow-hidden bg-[#2C1A10] border border-[#DEC9B0] ${aspectClass}`}
        >
          <ResilientImage src={value} alt={label} className="w-full h-full object-cover" />
        </div>

        <div className="sm:col-span-8 space-y-1.5">
          <div className="relative">
            <LinkIcon
              className="h-4 w-4 text-[#8C6D56] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id={id}
              type="text"
              dir="ltr"
              value={value}
              onChange={(e) => {
                setUploadError(null);
                onChange(e.target.value);
              }}
              placeholder="رابط الصورة (أو ارفع صورة من جهازك)"
              className="w-full pr-10 pl-3 py-2 rounded-xl bg-white border border-[#DEC9B0] text-xs text-left text-[#26160E] focus:outline-none focus:border-[#26160E]"
            />
          </div>
          {helperText && <p className="text-xs text-[#7B5D47]">{helperText}</p>}
          {uploadError && (
            <p className="text-xs font-semibold text-[#B91C1C]" role="alert">
              {uploadError}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
