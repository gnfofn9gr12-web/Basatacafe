import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, MoreVertical, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  cafeName?: string;
}

export function PWAInstallButton({ cafeName = 'كافيه بساطة' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [guideOpen, setGuideOpen] = useState(false);

  // Suppress install button once app is running in installed standalone mode
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setGuideOpen(true);
  };

  const modalContent =
    guideOpen && typeof document !== 'undefined'
      ? createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-install-guide-title"
            onClick={() => setGuideOpen(false)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl bg-[#FBF5EE] text-[#26160E] border border-[#DFC9B0] shadow-2xl"
            >
              {/* Header */}
              <div className="bg-[#1B100A] text-[#FAF3EA] px-5 py-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src="/pwa-192x192.png"
                    alt={`شعار ${cafeName}`}
                    width={44}
                    height={44}
                    className="w-11 h-11 rounded-xl border border-[#E5C399]/50 shrink-0 object-cover"
                  />
                  <div>
                    <h3
                      id="pwa-install-guide-title"
                      className="text-base font-extrabold leading-tight"
                    >
                      تثبيت تطبيق {cafeName}
                    </h3>
                    <p className="text-xs text-[#DFC4A6] mt-0.5">
                      افتح المنيو والعروض بسرعة من شاشتك الرئيسية
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setGuideOpen(false)}
                  aria-label="إغلاق نافذة التثبيت"
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-[#EBD9C6] hover:bg-white/10 cursor-pointer shrink-0"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Tailored Instructions */}
              <div className="p-5 space-y-4">
                {isIOS ? (
                  <div className="space-y-3">
                    <p className="text-sm font-bold text-[#26160E]">
                      خطوات التثبيت على أجهزة iPhone و iPad:
                    </p>
                    <ol className="space-y-2.5 text-sm text-[#4C3424] leading-relaxed">
                      <li className="flex items-start gap-2.5 bg-[#F4E8D9] rounded-xl p-3">
                        <span className="w-6 h-6 rounded-full bg-[#26160E] text-[#FAF3EA] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                          1
                        </span>
                        <span>
                          اضغط على زر <strong>المشاركة</strong>{' '}
                          <Share
                            className="inline h-4 w-4 text-[#8B4F1F] mx-0.5"
                            aria-hidden="true"
                          />{' '}
                          في شريط متصفح Safari.
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5 bg-[#F4E8D9] rounded-xl p-3">
                        <span className="w-6 h-6 rounded-full bg-[#26160E] text-[#FAF3EA] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                          2
                        </span>
                        <span>
                          اختر <strong>إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong>.
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5 bg-[#F4E8D9] rounded-xl p-3">
                        <span className="w-6 h-6 rounded-full bg-[#26160E] text-[#FAF3EA] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                          3
                        </span>
                        <span>
                          اضغط <strong>إضافة</strong> ليظهر تطبيق {cafeName} بشعاره الرسمي على
                          هاتفك.
                        </span>
                      </li>
                    </ol>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-sm font-bold text-[#26160E] flex items-center gap-2">
                      <Smartphone className="h-4 w-4 text-[#8B4F1F] shrink-0" aria-hidden="true" />
                      <span>خطوات التثبيت السريع على هاتفك أو جهازك:</span>
                    </p>
                    <ol className="space-y-2.5 text-sm text-[#4C3424] leading-relaxed">
                      <li className="flex items-start gap-2.5 bg-[#F4E8D9] rounded-xl p-3">
                        <span className="w-6 h-6 rounded-full bg-[#26160E] text-[#FAF3EA] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                          1
                        </span>
                        <span>
                          افتح قائمة المتصفح{' '}
                          <MoreVertical
                            className="inline h-4 w-4 text-[#8B4F1F]"
                            aria-hidden="true"
                          />{' '}
                          أعلى الصفحة (أو زر التثبيت في شريط العنوان).
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5 bg-[#F4E8D9] rounded-xl p-3">
                        <span className="w-6 h-6 rounded-full bg-[#26160E] text-[#FAF3EA] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                          2
                        </span>
                        <span>
                          اختر <strong>تثبيت التطبيق (Install App)</strong> أو{' '}
                          <strong>الإضافة إلى الشاشة الرئيسية</strong>.
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5 bg-[#F4E8D9] rounded-xl p-3">
                        <span className="w-6 h-6 rounded-full bg-[#26160E] text-[#FAF3EA] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                          3
                        </span>
                        <span>
                          اضغط <strong>تثبيت</strong> ليظهر شعار {cafeName} ضمن تطبيقاتك لتصفح
                          المنيو في أي وقت.
                        </span>
                      </li>
                    </ol>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setGuideOpen(false)}
                  className="w-full py-2.5 rounded-xl bg-[#26160E] text-[#FAF3EA] text-sm font-bold hover:bg-[#3A2216] transition-colors cursor-pointer"
                >
                  حسناً، فهمت
                </button>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <button
        type="button"
        onClick={() => void handleClick()}
        aria-label="تثبيت تطبيق كافيه بساطة"
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#E5C399] text-[#23140D] text-xs sm:text-sm font-extrabold hover:bg-[#F2D6B3] transition-colors shadow-xs whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF3EA]"
      >
        <Download className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" aria-hidden="true" />
        <span>تثبيت التطبيق</span>
      </button>

      {modalContent}
    </>
  );
}
