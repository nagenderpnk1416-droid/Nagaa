import { useStore } from '../context/StoreContext';
import { I18N } from '../data/storeData';

interface TopBannerProps {
  variant?: 'chegunta';
  rightHint?: 'freeDelivery' | 'distanceDelivery' | 'none';
}

export function TopBanner({ variant = 'chegunta', rightHint = 'freeDelivery' }: TopBannerProps) {
  const { language, setLanguage } = useStore();
  const copy = I18N[language];

  return (
    <div className="bg-light-primary text-light-on-primary">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm">
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            local_shipping
          </span>
          <span className="font-label text-label-md">
            {variant === 'chegunta' ? copy.topNoticeChegunta : copy.topNotice}
          </span>
        </div>

        <div className="flex items-center gap-gutter-md">
          {rightHint !== 'none' && (
            <span className="hidden sm:inline-flex items-center gap-1 font-label text-label-md text-light-on-primary-container">
              {rightHint === 'distanceDelivery' ? copy.distanceDelivery : copy.freeDelivery}
            </span>
          )}
          <div
            className="inline-flex items-center rounded-full bg-light-primary-container p-0.5 border border-light-on-primary-container/30"
            role="group"
            aria-label="Language toggle"
          >
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-2.5 py-0.5 rounded-full font-label text-label-md whitespace-nowrap transition-colors duration-state-change ${
                language === 'en'
                  ? 'bg-light-surface-container-lowest text-light-primary'
                  : 'text-light-on-primary hover:text-light-on-primary-container'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLanguage('te')}
              className={`px-2.5 py-0.5 rounded-full font-label text-label-md whitespace-nowrap transition-colors duration-state-change ${
                language === 'te'
                  ? 'bg-light-surface-container-lowest text-light-primary'
                  : 'text-light-on-primary hover:text-light-on-primary-container'
              }`}
            >
              తెలుగు
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
