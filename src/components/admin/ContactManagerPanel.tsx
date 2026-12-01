import React, { useEffect, useState } from 'react';
import { Check, Save } from 'lucide-react';
import { useCafeData } from '../../context/CafeDataContext';
import type { ContactInfo } from '../../types/cafe';
import { validateContactInfoInput } from '../../utils/menuLogic';

export function ContactManagerPanel() {
  const { contactInfo, saveContactInfo } = useCafeData();

  const [form, setForm] = useState<ContactInfo>(contactInfo);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setForm(contactInfo);
  }, [contactInfo]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateContactInfoInput(form);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setSaving(true);
    setErrors({});
    try {
      await saveContactInfo(form);
      setSavedNotice('تم تحديث بيانات التواصل والعنوان على الموقع بنجاح');
      window.setTimeout(() => setSavedNotice(null), 3500);
    } catch {
      setErrors({ general: 'تعذر حفظ بيانات التواصل. يرجى المحاولة مجدداً.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="space-y-6" aria-labelledby="contact-manager-heading">
      <div>
        <h2 id="contact-manager-heading" className="text-2xl font-extrabold text-[#26160E]">
          تعديل بيانات التواصل والعنوان
        </h2>
        <p className="text-sm text-[#6B4E3B] mt-1">
          حدّث أرقام الهاتف، العنوان، مواعيد العمل، وروابط صفحات الكافيه لتظهر للعملاء في الفوتر وصفحة التعريف.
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

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-[#FBF5EE] border border-[#E3CEB6] rounded-2xl overflow-hidden shadow-xs">
          <div className="bg-[#3B2316] text-[#FAF3EA] px-5 py-3">
            <h3 className="text-sm font-bold">بيانات الكافيه والتعريف</h3>
          </div>
          <div className="p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="cafe-name" className="block text-sm font-bold text-[#26160E] mb-1.5">
                  اسم الكافيه
                </label>
                <input
                  id="cafe-name"
                  type="text"
                  value={form.cafeName}
                  onChange={(e) => setForm((f) => ({ ...f, cafeName: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DEC9B0] text-sm text-[#26160E] focus:outline-none focus:border-[#2E1A11]"
                />
                {errors.cafeName && (
                  <p className="text-xs text-[#B91C1C] mt-1 font-semibold" role="alert">
                    {errors.cafeName}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="cafe-tagline" className="block text-sm font-bold text-[#26160E] mb-1.5">
                  شعار الفوتر
                </label>
                <input
                  id="cafe-tagline"
                  type="text"
                  value={form.tagline}
                  onChange={(e) => setForm((f) => ({ ...f, tagline: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DEC9B0] text-sm text-[#26160E] focus:outline-none focus:border-[#2E1A11]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="cafe-about" className="block text-sm font-bold text-[#26160E] mb-1.5">
                نبذة "عن بساطة"
              </label>
              <textarea
                id="cafe-about"
                rows={3}
                value={form.aboutText}
                onChange={(e) => setForm((f) => ({ ...f, aboutText: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DEC9B0] text-sm text-[#26160E] leading-relaxed focus:outline-none focus:border-[#2E1A11]"
              />
              {errors.aboutText && (
                <p className="text-xs text-[#B91C1C] mt-1 font-semibold" role="alert">
                  {errors.aboutText}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="bg-[#FBF5EE] border border-[#E3CEB6] rounded-2xl overflow-hidden shadow-xs">
          <div className="bg-[#3B2316] text-[#FAF3EA] px-5 py-3">
            <h3 className="text-sm font-bold">العنوان وأرقام التواصل</h3>
          </div>
          <div className="p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="cafe-phone" className="block text-sm font-bold text-[#26160E] mb-1.5">
                  رقم الهاتف
                </label>
                <input
                  id="cafe-phone"
                  type="tel"
                  dir="ltr"
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DEC9B0] text-sm text-[#26160E] tabular-nums-ar focus:outline-none focus:border-[#2E1A11]"
                />
                {errors.phone && (
                  <p className="text-xs text-[#B91C1C] mt-1 font-semibold" role="alert">
                    {errors.phone}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="cafe-whatsapp" className="block text-sm font-bold text-[#26160E] mb-1.5">
                  رقم الواتساب (اختياري)
                </label>
                <input
                  id="cafe-whatsapp"
                  type="tel"
                  dir="ltr"
                  value={form.whatsapp}
                  onChange={(e) => setForm((f) => ({ ...f, whatsapp: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DEC9B0] text-sm text-[#26160E] tabular-nums-ar focus:outline-none focus:border-[#2E1A11]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="cafe-address" className="block text-sm font-bold text-[#26160E] mb-1.5">
                العنوان بالتفصيل
              </label>
              <input
                id="cafe-address"
                type="text"
                value={form.address}
                onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DEC9B0] text-sm text-[#26160E] focus:outline-none focus:border-[#2E1A11]"
              />
              {errors.address && (
                <p className="text-xs text-[#B91C1C] mt-1 font-semibold" role="alert">
                  {errors.address}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="cafe-hours" className="block text-sm font-bold text-[#26160E] mb-1.5">
                مواعيد العمل
              </label>
              <input
                id="cafe-hours"
                type="text"
                value={form.workingHours}
                onChange={(e) => setForm((f) => ({ ...f, workingHours: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DEC9B0] text-sm text-[#26160E] focus:outline-none focus:border-[#2E1A11]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="cafe-fb" className="block text-sm font-bold text-[#26160E] mb-1.5">
                  رابط صفحة فيسبوك
                </label>
                <input
                  id="cafe-fb"
                  type="url"
                  dir="ltr"
                  value={form.facebookUrl}
                  onChange={(e) => setForm((f) => ({ ...f, facebookUrl: e.target.value }))}
                  placeholder="https://facebook.com/..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DEC9B0] text-xs text-[#26160E] focus:outline-none focus:border-[#2E1A11]"
                />
              </div>
              <div>
                <label htmlFor="cafe-ig" className="block text-sm font-bold text-[#26160E] mb-1.5">
                  رابط حساب إنستغرام
                </label>
                <input
                  id="cafe-ig"
                  type="url"
                  dir="ltr"
                  value={form.instagramUrl}
                  onChange={(e) => setForm((f) => ({ ...f, instagramUrl: e.target.value }))}
                  placeholder="https://instagram.com/..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DEC9B0] text-xs text-[#26160E] focus:outline-none focus:border-[#2E1A11]"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-[#2E1A11] text-[#FAF3EA] text-sm font-bold hover:bg-[#44271A] transition-colors disabled:opacity-60 cursor-pointer"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{saving ? 'جارٍ الحفظ...' : 'حفظ بيانات التواصل'}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
