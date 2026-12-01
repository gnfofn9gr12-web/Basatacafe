import React, { useState } from 'react';
import { Check, Eye, EyeOff, Pencil, Plus, Tag, Trash2, X } from 'lucide-react';
import { useCafeData } from '../../context/CafeDataContext';
import { ASSET_IMAGES } from '../../data/defaultMenu';
import type { Offer } from '../../types/cafe';
import { validateOfferInput } from '../../utils/menuLogic';
import { ResilientImage } from '../ResilientImage';
import { ImageFieldControl } from './ImageFieldControl';

interface OfferFormState {
  title: string;
  subtitle: string;
  badgeText: string;
  priceText: string;
  imageUrl: string;
  isActive: boolean;
}

export function OffersManagerPanel() {
  const { offers, addOffer, updateOffer, deleteOffer } = useCafeData();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingOffer, setEditingOffer] = useState<Offer | null>(null);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [form, setForm] = useState<OfferFormState>({
    title: '',
    subtitle: '',
    badgeText: 'عرض خاص',
    priceText: '',
    imageUrl: ASSET_IMAGES.offers,
    isActive: true,
  });

  const showSuccess = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => {
      setStatusMessage((cur) => (cur === msg ? null : cur));
    }, 3500);
  };

  const openAddModal = () => {
    setEditingOffer(null);
    setFormErrors({});
    setForm({
      title: '',
      subtitle: '',
      badgeText: 'عرض خاص',
      priceText: '',
      imageUrl: ASSET_IMAGES.offers,
      isActive: true,
    });
    setModalOpen(true);
  };

  const openEditModal = (offer: Offer) => {
    setEditingOffer(offer);
    setFormErrors({});
    setForm({
      title: offer.title,
      subtitle: offer.subtitle,
      badgeText: offer.badgeText,
      priceText: offer.priceText,
      imageUrl: offer.imageUrl,
      isActive: offer.isActive,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateOfferInput(form);
    if (!validation.valid) {
      setFormErrors(validation.errors);
      return;
    }

    setSaving(true);
    setFormErrors({});
    try {
      if (editingOffer) {
        await updateOffer({
          ...editingOffer,
          title: form.title.trim(),
          subtitle: form.subtitle.trim(),
          badgeText: form.badgeText.trim(),
          priceText: form.priceText.trim(),
          imageUrl: form.imageUrl.trim() || ASSET_IMAGES.offers,
          isActive: form.isActive,
        });
        showSuccess(`تم تحديث العرض "${form.title.trim()}"`);
      } else {
        await addOffer({
          title: form.title.trim(),
          subtitle: form.subtitle.trim(),
          badgeText: form.badgeText.trim(),
          priceText: form.priceText.trim(),
          imageUrl: form.imageUrl.trim() || ASSET_IMAGES.offers,
          isActive: form.isActive,
        });
        showSuccess(`تمت إضافة العرض "${form.title.trim()}"`);
      }
      setModalOpen(false);
    } catch {
      setFormErrors({ general: 'تعذر حفظ العرض. يرجى المحاولة مرة أخرى.' });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (offer: Offer) => {
    setSaving(true);
    try {
      await updateOffer({ ...offer, isActive: !offer.isActive });
      showSuccess(
        !offer.isActive ? `تم تفعيل عرض "${offer.title}"` : `تم إخفاء عرض "${offer.title}"`
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (offer: Offer) => {
    setSaving(true);
    try {
      await deleteOffer(offer.id);
      setConfirmDeleteId(null);
      showSuccess(`تم حذف عرض "${offer.title}"`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="space-y-6" aria-labelledby="offers-manager-heading">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 id="offers-manager-heading" className="text-2xl font-extrabold text-[#26160E]">
            إدارة العروض الخاصة
          </h2>
          <p className="text-sm text-[#6B4E3B] mt-1">
            أضف عروضاً ترويجية جديدة، عدّل تفاصيلها، أو أزل العروض المنتهية في أي وقت.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#2E1A11] text-[#FAF3EA] text-sm font-bold hover:bg-[#44271A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>إضافة عرض جديد</span>
        </button>
      </div>

      {statusMessage && (
        <div
          role="status"
          className="px-4 py-3 rounded-xl bg-[#EAF4EC] border border-[#B5D9BE] text-[#1D5C2E] text-sm font-semibold flex items-center gap-2"
        >
          <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{statusMessage}</span>
        </div>
      )}

      {offers.length === 0 ? (
        <div className="bg-[#FBF5EE] border border-[#E3CEB6] rounded-2xl p-12 text-center">
          <Tag className="h-10 w-10 text-[#8D6B52] mx-auto mb-3" aria-hidden="true" />
          <h3 className="text-lg font-bold text-[#26160E]">لا توجد عروض حالياً</h3>
          <p className="text-sm text-[#6B4E3B] mt-1">
            ابدأ بإضافة عرض ترويجي مميز ليظهر في بانر العروض على الموقع.
          </p>
          <button
            type="button"
            onClick={openAddModal}
            className="mt-4 px-5 py-2.5 rounded-xl bg-[#2E1A11] text-[#FAF3EA] text-sm font-bold hover:bg-[#44271A] cursor-pointer"
          >
            إضافة أول عرض
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {offers.map((offer) => (
            <article
              key={offer.id}
              className="bg-[#FBF5EE] border border-[#E3CEB6] rounded-2xl overflow-hidden shadow-xs flex flex-col"
            >
              <div className="relative aspect-[16/9] bg-[#2C1A10]">
                <ResilientImage
                  src={offer.imageUrl}
                  alt={offer.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                <div className="absolute bottom-3 right-4 left-4 flex items-end justify-between gap-2 text-white">
                  <div>
                    {offer.badgeText && (
                      <p className="text-xs font-bold text-[#E5C399]">{offer.badgeText}</p>
                    )}
                    <h3 className="text-lg font-extrabold leading-snug">{offer.title}</h3>
                  </div>
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-md shrink-0 ${
                      offer.isActive
                        ? 'bg-[#1D5C2E] text-white'
                        : 'bg-[#4B3B31] text-[#E6D6C5]'
                    }`}
                  >
                    {offer.isActive ? 'مفعّل' : 'مخفي'}
                  </span>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <p className="text-sm text-[#5B4333] leading-relaxed">{offer.subtitle}</p>
                  {offer.priceText && (
                    <p className="mt-2 text-base font-extrabold text-[#7B4419] tabular-nums-ar">
                      {offer.priceText}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-[#EBDDCD] flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => void handleToggleActive(offer)}
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F3E7D8] text-[#3A2216] text-xs font-bold hover:bg-[#E7D4BE] cursor-pointer"
                  >
                    {offer.isActive ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>إخفاء مؤقت</span>
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>تفعيل العرض</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditModal(offer)}
                      aria-label={`تعديل عرض ${offer.title}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#DEC9B0] text-xs font-bold text-[#26160E] hover:bg-[#EFE2D1] cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>تعديل</span>
                    </button>

                    {confirmDeleteId === offer.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => void handleDelete(offer)}
                          disabled={saving}
                          aria-label={`تأكيد حذف عرض ${offer.title}`}
                          className="px-3 py-1.5 rounded-lg bg-[#B91C1C] text-white text-xs font-bold hover:bg-[#991B1B] cursor-pointer"
                        >
                          تأكيد
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#EFE1D0] text-[#4C3424] text-xs font-bold cursor-pointer"
                        >
                          إلغاء
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(offer.id)}
                        aria-label={`حذف عرض ${offer.title}`}
                        className="p-2 rounded-lg border border-[#E7C7C7] text-[#991B1B] hover:bg-[#FEE2E2] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Add / Edit Offer Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="offer-modal-title"
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-[#FBF5EE] border border-[#DFC9B0] rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 bg-[#2E1A11] text-[#FAF3EA]">
              <h3 id="offer-modal-title" className="text-lg font-extrabold">
                {editingOffer ? 'تعديل العرض' : 'إضافة عرض جديد'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="إغلاق نافذة العرض"
                className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/10 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {formErrors.general && (
                <div role="alert" className="p-3 rounded-xl bg-[#FEE2E2] text-[#991B1B] text-xs font-semibold">
                  {formErrors.general}
                </div>
              )}

              <div>
                <label htmlFor="offer-title" className="block text-sm font-bold text-[#26160E] mb-1.5">
                  عنوان العرض
                </label>
                <input
                  id="offer-title"
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="مثال: عرض بساطة الصباحي"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DEC9B0] text-sm text-[#26160E] focus:outline-none focus:border-[#2E1A11]"
                />
                {formErrors.title && (
                  <p className="text-xs text-[#B91C1C] mt-1 font-semibold" role="alert">
                    {formErrors.title}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="offer-subtitle" className="block text-sm font-bold text-[#26160E] mb-1.5">
                  تفاصيل العرض
                </label>
                <textarea
                  id="offer-subtitle"
                  rows={2}
                  value={form.subtitle}
                  onChange={(e) => setForm((f) => ({ ...f, subtitle: e.target.value }))}
                  placeholder="اشرح تفاصيل العرض للعملاء..."
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#DEC9B0] text-sm text-[#26160E] focus:outline-none focus:border-[#2E1A11]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="offer-badge" className="block text-sm font-bold text-[#26160E] mb-1.5">
                    عنوان مصغر (اختياري)
                  </label>
                  <input
                    id="offer-badge"
                    type="text"
                    value={form.badgeText}
                    onChange={(e) => setForm((f) => ({ ...f, badgeText: e.target.value }))}
                    placeholder="عرض اليوم"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DEC9B0] text-sm text-[#26160E] focus:outline-none focus:border-[#2E1A11]"
                  />
                </div>
                <div>
                  <label htmlFor="offer-price" className="block text-sm font-bold text-[#26160E] mb-1.5">
                    سعر العرض
                  </label>
                  <input
                    id="offer-price"
                    type="text"
                    value={form.priceText}
                    onChange={(e) => setForm((f) => ({ ...f, priceText: e.target.value }))}
                    placeholder="مثال: 35 ج.م بدلاً من 45 ج.م"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DEC9B0] text-sm text-[#26160E] focus:outline-none focus:border-[#2E1A11]"
                  />
                </div>
              </div>

              <ImageFieldControl
                id="offer-image-url"
                label="صورة العرض"
                value={form.imageUrl}
                onChange={(nextUrl) => setForm((f) => ({ ...f, imageUrl: nextUrl }))}
                aspectClass="aspect-[16/10]"
              />

              <label className="flex items-center gap-2.5 text-sm font-semibold text-[#26160E] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
                  className="w-4 h-4 rounded accent-[#2E1A11]"
                />
                <span>تفعيل العرض ليظهر فوراً على الموقع</span>
              </label>

              <div className="pt-3 border-t border-[#E5D3BD] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-[#EFE2D1] text-[#4C3424] text-sm font-bold hover:bg-[#E4D1BA] cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl bg-[#2E1A11] text-[#FAF3EA] text-sm font-bold hover:bg-[#44271A] disabled:opacity-60 cursor-pointer"
                >
                  {saving ? 'جارٍ الحفظ...' : editingOffer ? 'حفظ العرض' : 'نشر العرض'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
