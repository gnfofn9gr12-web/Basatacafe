import React, { useMemo, useState } from 'react';
import {
  Check,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useCafeData } from '../../context/CafeDataContext';
import { ASSET_IMAGES, CATEGORY_LIST } from '../../data/defaultMenu';
import type { MenuCategory, MenuItem } from '../../types/cafe';
import {
  CATEGORY_LABELS,
  filterMenuItems,
  formatPriceEgp,
  validateMenuItemInput,
} from '../../utils/menuLogic';
import { ResilientImage } from '../ResilientImage';
import { ImageFieldControl } from './ImageFieldControl';

interface MenuFormState {
  name: string;
  category: MenuCategory;
  price: string;
  description: string;
  imageUrl: string;
  isFeatured: boolean;
}

const DEFAULT_IMAGE_BY_CATEGORY: Record<MenuCategory, string> = {
  coffee: ASSET_IMAGES.turkishCoffee,
  cappuccino: ASSET_IMAGES.cappuccino,
  hot_drinks: ASSET_IMAGES.hotDrinks,
  cold_drinks: ASSET_IMAGES.offers,
};

export function MenuManagerPanel() {
  const { menuItems, addMenuItem, updateMenuItem, deleteMenuItem } = useCafeData();

  const [selectedCategory, setSelectedCategory] = useState<MenuCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Quick inline price edit state
  const [inlinePriceId, setInlinePriceId] = useState<string | null>(null);
  const [inlinePriceValue, setInlinePriceValue] = useState('');

  const [form, setForm] = useState<MenuFormState>({
    name: '',
    category: 'coffee',
    price: '',
    description: '',
    imageUrl: ASSET_IMAGES.turkishCoffee,
    isFeatured: false,
  });

  const filteredItems = useMemo(
    () => filterMenuItems(menuItems, selectedCategory, searchQuery),
    [menuItems, selectedCategory, searchQuery]
  );

  const showSuccess = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => {
      setStatusMessage((cur) => (cur === msg ? null : cur));
    }, 3500);
  };

  const openAddModal = () => {
    setEditingItem(null);
    setFormErrors({});
    setForm({
      name: '',
      category: selectedCategory === 'all' ? 'coffee' : selectedCategory,
      price: '',
      description: '',
      imageUrl:
        selectedCategory === 'all'
          ? ASSET_IMAGES.turkishCoffee
          : DEFAULT_IMAGE_BY_CATEGORY[selectedCategory],
      isFeatured: false,
    });
    setModalOpen(true);
  };

  const openEditModal = (item: MenuItem) => {
    setEditingItem(item);
    setFormErrors({});
    setForm({
      name: item.name,
      category: item.category,
      price: String(item.price),
      description: item.description,
      imageUrl: item.imageUrl,
      isFeatured: item.isFeatured,
    });
    setModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = form.price.trim() === '' ? NaN : Number(form.price);
    const validation = validateMenuItemInput({
      name: form.name,
      category: form.category,
      price: numericPrice,
      description: form.description,
      imageUrl: form.imageUrl,
    });

    if (!validation.valid) {
      setFormErrors(validation.errors);
      return;
    }

    setSaving(true);
    setFormErrors({});
    try {
      if (editingItem) {
        await updateMenuItem({
          ...editingItem,
          name: form.name.trim(),
          category: form.category,
          price: numericPrice,
          description: form.description.trim(),
          imageUrl: form.imageUrl.trim() || DEFAULT_IMAGE_BY_CATEGORY[form.category],
          isFeatured: form.isFeatured,
        });
        showSuccess(`تم تحديث "${form.name.trim()}" بنجاح`);
      } else {
        await addMenuItem({
          name: form.name.trim(),
          category: form.category,
          price: numericPrice,
          description: form.description.trim(),
          imageUrl: form.imageUrl.trim() || DEFAULT_IMAGE_BY_CATEGORY[form.category],
          isFeatured: form.isFeatured,
        });
        showSuccess(`تمت إضافة "${form.name.trim()}" إلى المنيو`);
      }
      setModalOpen(false);
    } catch {
      setFormErrors({
        general: 'تعذر حفظ التعديلات. يرجى التأكد من صلاحية حساب المدير والمحاولة مجدداً.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveInlinePrice = async (item: MenuItem) => {
    const nextPrice = inlinePriceValue.trim() === '' ? NaN : Number(inlinePriceValue);
    if (!Number.isFinite(nextPrice) || nextPrice < 0 || nextPrice > 100000) {
      return;
    }
    setSaving(true);
    try {
      await updateMenuItem({ ...item, price: nextPrice });
      setInlinePriceId(null);
      showSuccess(`تم تعديل سعر "${item.name}" إلى ${formatPriceEgp(nextPrice)}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: MenuItem) => {
    setSaving(true);
    try {
      await deleteMenuItem(item.id);
      setConfirmDeleteId(null);
      showSuccess(`تم حذف "${item.name}" من المنيو`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="space-y-6" aria-labelledby="menu-manager-heading">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 id="menu-manager-heading" className="text-2xl font-extrabold text-[#26160E]">
            إدارة المنيو والأسعار
          </h2>
          <p className="text-sm text-[#6B4E3B] mt-1">
            عدّل أسماء الأصناف وأسعارها وصورها، أو أضف أصنافاً جديدة لتظهر فوراً لعملاء الكافيه.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#2E1A11] text-[#FAF3EA] text-sm font-bold hover:bg-[#44271A] transition-colors shadow-xs whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>إضافة صنف جديد</span>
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

      {/* Filter + Search Toolbar */}
      <div className="bg-[#FBF5EE] border border-[#E3CEB6] rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-colors whitespace-nowrap cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-[#2E1A11] text-[#FAF3EA]'
                : 'bg-[#F3E7D8] text-[#4C3424] hover:bg-[#E7D4BE]'
            }`}
          >
            الكل ({menuItems.length})
          </button>
          {CATEGORY_LIST.map((cat) => {
            const count = menuItems.filter((m) => m.category === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-[#2E1A11] text-[#FAF3EA]'
                    : 'bg-[#F3E7D8] text-[#4C3424] hover:bg-[#E7D4BE]'
                }`}
              >
                {cat.label} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="h-4 w-4 text-[#8A6952] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="بحث باسم الصنف..."
            aria-label="بحث في أصناف المنيو"
            className="w-full pr-9 pl-3 py-2 rounded-xl bg-white border border-[#DEC9B0] text-sm text-[#26160E] focus:outline-none focus:border-[#2E1A11]"
          />
        </div>
      </div>

      {/* Menu Table Card styled after Image 3 warm coffee surface */}
      <div className="bg-[#FBF5EE] border border-[#E3CEB6] rounded-2xl overflow-hidden shadow-xs">
        <div className="bg-[#3B2316] text-[#FAF3EA] px-5 py-3.5 flex items-center justify-between">
          <h3 className="text-sm font-bold">قائمة الأصناف ({filteredItems.length})</h3>
          <span className="text-xs text-[#E5C399]">اضغط على السعر للتعديل السريع</span>
        </div>

        {filteredItems.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-semibold text-[#5B4333]">
              لا توجد أصناف مطابقة للفلتر الحالي.
            </p>
            <button
              type="button"
              onClick={openAddModal}
              className="mt-4 px-4 py-2 rounded-xl bg-[#2E1A11] text-[#FAF3EA] text-sm font-bold hover:bg-[#44271A] cursor-pointer"
            >
              إضافة أول صنف
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#EBDDCD]">
            {filteredItems.map((item) => {
              const isInlineEditing = inlinePriceId === item.id;
              const isConfirmingDelete = confirmDeleteId === item.id;

              return (
                <div
                  key={item.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F5EBDE]/70 transition-colors"
                >
                  {/* Item photo & details */}
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#2C1A10] border border-[#DEC9B0] shrink-0">
                      <ResilientImage
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="text-base font-bold text-[#26160E] truncate">
                          {item.name}
                        </h4>
                        {item.isFeatured && (
                          <span className="text-xs font-bold text-[#8B4F1F] inline-flex items-center gap-0.5 shrink-0">
                            <Star className="h-3.5 w-3.5 fill-[#D99B4E] text-[#D99B4E]" aria-hidden="true" />
                            <span>مميز</span>
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#7D5E48] mt-0.5">
                        {CATEGORY_LABELS[item.category]}
                        {item.description ? ` · ${item.description}` : ''}
                      </p>
                    </div>
                  </div>

                  {/* Price & Actions */}
                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                    {isInlineEditing ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          min="0"
                          step="0.5"
                          value={inlinePriceValue}
                          onChange={(e) => setInlinePriceValue(e.target.value)}
                          aria-label={`السعر الجديد لصنف ${item.name}`}
                          className="w-24 px-2.5 py-1.5 rounded-lg bg-white border border-[#2E1A11] text-sm font-bold text-[#26160E] tabular-nums-ar"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              void handleSaveInlinePrice(item);
                            } else if (e.key === 'Escape') {
                              setInlinePriceId(null);
                            }
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => void handleSaveInlinePrice(item)}
                          disabled={saving}
                          aria-label={`حفظ سعر ${item.name}`}
                          className="p-2 rounded-lg bg-[#2E1A11] text-[#FAF3EA] hover:bg-[#44271A] cursor-pointer"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setInlinePriceId(null)}
                          aria-label="إلغاء تعديل السعر"
                          className="p-2 rounded-lg bg-[#EFE1D0] text-[#4C3424] hover:bg-[#E4D1BA] cursor-pointer"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setInlinePriceId(item.id);
                          setInlinePriceValue(String(item.price));
                        }}
                        aria-label={`تعديل سعر ${item.name} السريع`}
                        className="px-3.5 py-1.5 rounded-lg bg-[#F1E1CE] text-[#26160E] font-extrabold text-sm hover:bg-[#E5C399] transition-colors tabular-nums-ar cursor-pointer whitespace-nowrap"
                      >
                        {formatPriceEgp(item.price)}
                      </button>
                    )}

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        aria-label={`تعديل ${item.name}`}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-[#DEC9B0] text-xs font-bold text-[#26160E] hover:bg-[#EFE2D1] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>تعديل</span>
                      </button>

                      {isConfirmingDelete ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => void handleDelete(item)}
                            disabled={saving}
                            aria-label={`تأكيد حذف ${item.name}`}
                            className="px-3 py-2 rounded-lg bg-[#B91C1C] text-white text-xs font-bold hover:bg-[#991B1B] cursor-pointer whitespace-nowrap"
                          >
                            تأكيد الحذف
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            aria-label="إلغاء الحذف"
                            className="px-2.5 py-2 rounded-lg bg-[#EFE1D0] text-[#4C3424] text-xs font-bold cursor-pointer"
                          >
                            إلغاء
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          aria-label={`حذف ${item.name}`}
                          className="p-2 rounded-lg border border-[#E7C7C7] text-[#991B1B] hover:bg-[#FEE2E2] transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add / Edit Item Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="item-modal-title"
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-[#FBF5EE] border border-[#DFC9B0] rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 bg-[#2E1A11] text-[#FAF3EA]">
              <h3 id="item-modal-title" className="text-lg font-extrabold">
                {editingItem ? `تعديل الصنف: ${editingItem.name}` : 'إضافة صنف جديد للمنيو'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="إغلاق نافذة الصنف"
                className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/10 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-5">
              {formErrors.general && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-[#FEE2E2] text-[#991B1B] text-xs font-semibold"
                >
                  {formErrors.general}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="item-name" className="block text-sm font-bold text-[#26160E] mb-1.5">
                    اسم الصنف
                  </label>
                  <input
                    id="item-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="مثال: كابتشينو كراميل حليب"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DEC9B0] text-sm text-[#26160E] focus:outline-none focus:border-[#2E1A11]"
                  />
                  {formErrors.name && (
                    <p className="text-xs text-[#B91C1C] mt-1 font-semibold" role="alert">
                      {formErrors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="item-price" className="block text-sm font-bold text-[#26160E] mb-1.5">
                    السعر (ج.م)
                  </label>
                  <input
                    id="item-price"
                    type="number"
                    min="0"
                    step="0.5"
                    value={form.price}
                    onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                    placeholder="20"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DEC9B0] text-sm text-[#26160E] tabular-nums-ar focus:outline-none focus:border-[#2E1A11]"
                  />
                  {formErrors.price && (
                    <p className="text-xs text-[#B91C1C] mt-1 font-semibold" role="alert">
                      {formErrors.price}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="item-category" className="block text-sm font-bold text-[#26160E] mb-1.5">
                  القسم
                </label>
                <select
                  id="item-category"
                  value={form.category}
                  onChange={(e) => {
                    const nextCat = e.target.value as MenuCategory;
                    setForm((f) => ({
                      ...f,
                      category: nextCat,
                      imageUrl: !editingItem ? DEFAULT_IMAGE_BY_CATEGORY[nextCat] : f.imageUrl,
                    }));
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DEC9B0] text-sm text-[#26160E] focus:outline-none focus:border-[#2E1A11]"
                >
                  {CATEGORY_LIST.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label}
                    </option>
                  ))}
                </select>
                {formErrors.category && (
                  <p className="text-xs text-[#B91C1C] mt-1 font-semibold" role="alert">
                    {formErrors.category}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="item-description"
                  className="block text-sm font-bold text-[#26160E] mb-1.5"
                >
                  وصف مختصر (اختياري)
                </label>
                <textarea
                  id="item-description"
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="وصف سريع لمكونات أو طعم المشروب..."
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#DEC9B0] text-sm text-[#26160E] focus:outline-none focus:border-[#2E1A11]"
                />
              </div>

              <ImageFieldControl
                id="item-image-url"
                label="صورة المنتج"
                value={form.imageUrl}
                onChange={(nextUrl) => setForm((f) => ({ ...f, imageUrl: nextUrl }))}
                aspectClass="aspect-square"
                helperText="يمكنك رفع صورة جديدة من جهازك أو لصق رابط مباشر للصورة."
              />

              <label className="flex items-center gap-2.5 text-sm font-semibold text-[#26160E] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => setForm((f) => ({ ...f, isFeatured: e.target.checked }))}
                  className="w-4 h-4 rounded accent-[#2E1A11]"
                />
                <span>إظهار ضمن "مختارات بساطة" في الصفحة الرئيسية</span>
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
                  {saving ? 'جارٍ الحفظ...' : editingItem ? 'حفظ التعديلات' : 'إضافة الصنف'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
