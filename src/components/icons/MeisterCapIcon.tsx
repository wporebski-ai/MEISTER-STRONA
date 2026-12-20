import type { CSSProperties } from 'react';

/**
 * Monochrome silhouette of Meister in his cap (exact match with Android status-bar icon
 * `ic_notification_meister.png`). Adapts cleanly to `currentColor` via CSS alpha masking.
 */
const MEISTER_CAP_PNG_DATA_URI =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAACpklEQVR42u2bX2jNYRjH3wsbbTRjbbdaqdVMLnYlZa240LQrrciFKIrl350k5cqUP+eGy92ZYqyWUi5cGYlQcoGmkfmTGTND5uP31HuBGprzvs/znvP73Jy70/l+zq9fz/s8z+tcTk5OTIB5wMJyDb8FGAO+AA+BZSIDqCjVwIuyoF3AaeAO8JlfmQa+eilDwClgPVCdevCVQB/wkdnxJpNXAJakFrwJGPT/bDGYBHqABSmE7wYmCMMDoMVq8LnZo9oLfCcs74A2a+Ersjf5eeIxbupJ8G/32NyTWsJC+A0RHvuZ2K4dfj7wDD2GtAVsQxcpnuo1BVxFnzVa4Wt9gaLNfi0BbdjgjJaAXUYEXNMScMKIgGEtAReNCJhUOTYDN40IkCJst4aAR9hiICvJG2KFn+ObFdZ4DqyOIWCFr8Is8knOJyHDVwOPsY30HNeGEtBFGryQZmwIASdJh70hBPQaC7lHqsEZehKFcngCWvzvWuVb8ONexijQGkLADkPhx35vlQNVQKN8hnoJLgW+GRFwXOsccN1AeBm6NGkJ2GxAwAegUktAJXBfWcB71Wky0KHYDtcX4CVotsSHnTbAFUUBlywIOKQoYKsFAY3++BkbmRDXWhmMXlAQUHBWAPojh5cqtNmSgBuRBdy1thwxElnAMUvha4CpyALWWRLQGjn8a1ObYsDOspgE/0HAYMTwoyZ2gn4KL5thryIK6HHWiNgffALUWRRQD7yMIGCjswrQGbhHOBFkwFFkCQcDNUfkOw+7FPBr7cWWMOBSAjhSpBV5uV9wLskrNdKo+I91edk6OSp9Bpcy2RF5OXB7FnP9Blcq+PsD+4C3/yjgsitFgMXAAeDpXwRscqWMH6a0+xtht/wUd8qX02eTuA8U4CxR5XJycizwA1kS3jb4gTieAAAAAElFTkSuQmCC';

export function MeisterCapIcon({ className = 'w-5 h-5' }: { className?: string }) {
  const maskStyle: CSSProperties = {
    backgroundColor: 'currentColor',
    WebkitMaskImage: `url("${MEISTER_CAP_PNG_DATA_URI}")`,
    maskImage: `url("${MEISTER_CAP_PNG_DATA_URI}")`,
    WebkitMaskSize: 'contain',
    maskSize: 'contain',
    WebkitMaskRepeat: 'no-repeat',
    maskRepeat: 'no-repeat',
    WebkitMaskPosition: 'center',
    maskPosition: 'center',
  };

  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 ${className}`}
      style={maskStyle}
    />
  );
}
