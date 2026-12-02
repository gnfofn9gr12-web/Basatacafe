import React, { useEffect, useRef, useState } from 'react';
import { Check, Plus, RotateCcw, Save, Trash2, Upload } from 'lucide-react';
import { useCafeData } from '../../context/CafeDataContext';
import { ASSET_IMAGES } from '../../data/defaultMenu';
import type { BannerConfig } from '../../types/cafe';
import { compressImageFile } from '../../utils/imageUpload';
import { validateBannerConfigInput } from '../../utils/menuLogic';
import { ResilientImage } from '../ResilientImage';
import { ImageFieldControl } from './ImageFieldControl';

export function BannersManagerPanel() {
  const { banners, saveBanners } = useCafeData();

  const [form, setForm] = useState<BannerConfig>(banners);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [newGalleryUrl, setNewGalleryUrl] = useState('');
  const galleryFileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setForm(banners);
  }, [banners]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateBannerConfigInput(form);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setSaving(true);
    setErrors({});
    try {
      await saveBanners(form);
      setSavedNotice('تم حفظ صور البنرات والمعرض وتحديث الموقع بنجاح');
      window.setTimeout(() => setSavedNotice(null), 3500);
    } catch {
      setErrors({ general: 'تعذر حفظ البنرات. يرجى المحاولة مرة أخرى.' });
    } finally {
      setSaving(false);
    }
  };

  const handleAddGalleryUrl = () => {
    const trimmed = newGalleryUrl.trim();
    if (!trimmed || form.galleryImages.length >= 8) return;
    setForm((prev) => ({
      ...prev,
      galleryImages: [...prev.galleryImages, trimmed],
    }));
    setNewGalleryUrl('');
  };

  const handleGalleryFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || form.galleryImages.length >= 8) return;
    try {
      const compressed = await compressImageFile(file);
      setForm((prev) => ({
        ...prev,
        galleryImages: [...prev.galleryImages, compressed],
      }));
    } catch (err) {
      setErrors({
        galleryImages: err instanceof Error ? err.message : 'تعذر رفع الصورة للمعرض',
      });
    } finally {
      if (galleryFileRef.current) galleryFileRef.current.value = '';
    }
  };

  const handleRemoveGalleryImage = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      galleryImages: prev.galleryImages.filter((_, i) => i !== idx),
    }));
  };

  return (
    <section className="space-y-6" aria-labelledby="banners-manager-heading">
      <div>
        <h2 id="banners-manager-heading" className="text-2xl font-extrabold text-[#26160E]">
          تغيير صور البنرات والمعرض
        </h2>
        <p className="text-sm text-[#6B4E3B] mt-1">
          تحكم في صور البنر الرئيسي، صورة قسم عن بساطة، بنر العروض الخاصة، وصور معرض الكافيه.
        </p>
      </div>

      {savedNotice && (
        <div
          role="status"
          className="px-4 py-3 rounded-xl bg-[#EAF4EC] border border-[#B5D9BE] text-[#1D5C2E] text-sm font-semibold flex items-center gap-2"
        >
          <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{savedNotice}</span>
        </div>
      )}

      {errors.general && (
        <div role="alert" className="px-4 py-3 rounded-xl bg-[#FEE2E2] text-[#991B1B] text-sm font-semibold">
          {errors.general}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Hero Banner Card */}
        <div className="bg-[#FBF5EE] border border-[#E3CEB6] rounded-2xl overflow-hidden shadow-xs">
          <div className="bg-[#3B2316] text-[#FAF3EA] px-5 py-3 flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold">البنر الرئيسي (الصورة الخلفية في الواجهة الأولى)</h3>
            {form.heroImageUrl !== ASSET_IMAGES.heroFacade && (
              <button
                type="button"
                onClick={() =>
                  setForm((f) => ({ ...f, heroImageUrl: ASSET_IMAGES.heroFacade }))
                }
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#E5C399]/20 text-[#F3D8B6] text-xs font-bold hover:bg-[#E5C399]/30 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>استعادة صورة الواجهة الافتراضية</span>
              </button>
            )}
          </div>
          <div className="p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="hero-title" className="block text-sm font-bold text-[#26160E] mb-1.5">
                  العنوان الرئيسي
                </label>
                <input
                  id="hero-title"
                  type="text"
                  value={form.heroTitle}
                  onChange={(e) => setForm((f) => ({ ...f, heroTitle: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DEC9B0] text-sm text-[#26160E] focus:outline-none focus:border-[#2E1A11]"
                />
                {errors.heroTitle && (
                  <p className="text-xs text-[#B91C1C] mt-1 font-semibold" role="alert">
                    {errors.heroTitle}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="hero-subtitle" className="block text-sm font-bold text-[#26160E] mb-1.5">
                  الشعار الفرعي
                </label>
                <input
                  id="hero-subtitle"
                  type="text"
                  value={form.heroSubtitle}
                  onChange={(e) => setForm((f) => ({ ...f, heroSubtitle: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DEC9B0] text-sm text-[#26160E] focus:outline-none focus:border-[#2E1A11]"
                />
              </div>
            </div>

            <ImageFieldControl
              id="hero-banner-url"
              label="صورة البنر الرئيسي (خلفية بساطة)"
              value={form.heroImageUrl}
              onChange={(nextUrl) => setForm((f) => ({ ...f, heroImageUrl: nextUrl }))}
              aspectClass="aspect-[16/9]"
              helperText="ارفع أي صورة جديدة من جهازك أو الصق رابطها ثم اضغط حفظ لتغيير خلفية الواجهة الرئيسية فوراً."
            />
          </div>
        </div>

        {/* About & Offers Banners */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[#FBF5EE] border border-[#E3CEB6] rounded-2xl overflow-hidden shadow-xs">
            <div className="bg-[#3B2316] text-[#FAF3EA] px-5 py-3">
              <h3 className="text-sm font-bold">صورة قسم "عن بساطة"</h3>
            </div>
            <div className="p-5">
              <ImageFieldControl
                id="about-banner-url"
                label="صورة أجواء الكافيه"
                value={form.aboutImageUrl}
                onChange={(nextUrl) => setForm((f) => ({ ...f, aboutImageUrl: nextUrl }))}
                aspectClass="aspect-[4/3]"
              />
            </div>
          </div>

          <div className="bg-[#FBF5EE] border border-[#E3CEB6] rounded-2xl overflow-hidden shadow-xs">
            <div className="bg-[#3B2316] text-[#FAF3EA] px-5 py-3">
              <h3 className="text-sm font-bold">بنر قسم "عروض خاصة"</h3>
            </div>
            <div className="p-5">
              <ImageFieldControl
                id="offers-banner-url"
                label="خلفية بنر العروض"
                value={form.offersBannerImageUrl}
                onChange={(nextUrl) => setForm((f) => ({ ...f, offersBannerImageUrl: nextUrl }))}
                aspectClass="aspect-[16/10]"
              />
            </div>
          </div>
        </div>

        {/* Gallery Images Manager */}
        <div className="bg-[#FBF5EE] border border-[#E3CEB6] rounded-2xl overflow-hidden shadow-xs">
          <div className="bg-[#3B2316] text-[#FAF3EA] px-5 py-3 flex items-center justify-between">
            <h3 className="text-sm font-bold">
              صور معرض الكافيه ({form.galleryImages.length} / 8)
            </h3>
            <button
              type="button"
              disabled={form.galleryImages.length >= 8}
              onClick={() => galleryFileRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#E5C399] text-[#23140D] text-xs font-bold hover:bg-[#F3D8B6] disabled:opacity-50 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>رفع صورة للمعرض</span>
            </button>
            <input
              ref={galleryFileRef}
              type="file"
              accept="image/*"
              onChange={handleGalleryFileUpload}
              className="hidden"
              aria-label="رفع صورة جديدة لمعرض الصور"
            />
          </div>

          <div className="p-5 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {form.galleryImages.map((img, idx) => (
                <div
                  key={`${img.slice(0, 24)}-${idx}`}
                  className="relative group aspect-[4/3] rounded-xl overflow-hidden bg-[#2C1A10] border border-[#DEC9B0]"
                >
                  <ResilientImage
                    src={img}
                    alt={`صورة معرض ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveGalleryImage(idx)}
                    aria-label={`حذف صورة المعرض رقم ${idx + 1}`}
                    className="absolute top-2 left-2 p-1.5 rounded-lg bg-black/75 text-white hover:bg-[#B91C1C] transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {form.galleryImages.length < 8 && (
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  dir="ltr"
                  value={newGalleryUrl}
                  onChange={(e) => setNewGalleryUrl(e.target.value)}
                  placeholder="أضف رابط صورة جديدة للمعرض..."
                  aria-label="رابط صورة جديدة للمعرض"
                  className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-[#DEC9B0] text-xs text-[#26160E] focus:outline-none focus:border-[#2E1A11]"
                />
                <button
                  type="button"
                  onClick={handleAddGalleryUrl}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#EFE1D0] text-[#26160E] text-xs font-bold hover:bg-[#E5C399] cursor-pointer whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>إضافة بالرابط</span>
                </button>
              </div>
            )}

            {errors.galleryImages && (
              <p className="text-xs text-[#B91C1C] font-semibold" role="alert">
                {errors.galleryImages}
              </p>
            )}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-[#2E1A11] text-[#FAF3EA] text-sm font-bold hover:bg-[#44271A] transition-colors disabled:opacity-60 cursor-pointer"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{saving ? 'جارٍ الحفظ...' : 'حفظ صور البنرات والمعرض'}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
