import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/usePWAInstall';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-[#26160E] border border-[#E5C399]/60 px-4 py-2.5 text-xs font-bold text-[#FAF3EA] shadow-xl"
    >
      <WifiOff className="h-4 w-4 text-[#E5C399] shrink-0" aria-hidden="true" />
      <span>أنت غير متصل بالإنترنت — يتم عرض النسخة المحفوظة من المنيو.</span>
    </div>
  );
}
