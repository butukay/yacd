import type { NavIconId } from './types';

// All six symbols share a 24-point grid. Filled areas use the foreground
// colour, leaving the cutouts transparent over both navigation materials.
function symbol(id: NavIconId, selected: boolean) {
  const fill = selected ? 'currentColor' : 'none';
  switch (id) {
    case 'activity':
      return (
        <g fill={fill} strokeWidth={1.7}>
          <rect x="2.4" y="12.2" width="4.3" height="8.6" rx="1.25" />
          <rect x="9.85" y="7.6" width="4.3" height="13.2" rx="1.25" />
          <rect x="17.3" y="3.2" width="4.3" height="17.6" rx="1.25" />
        </g>
      );
    case 'globe':
      return (
        <>
          <circle cx="12" cy="12" r="9.9" />
          <ellipse cx="12" cy="12" rx="4.3" ry="9.9" />
          <path d="M2.5 9h19M2.5 15h19" />
        </>
      );
    case 'command':
      return (
        <path d="m2 5 1.65 1.65L7.2 3M11 5h10.5M2 12l1.65 1.65L7.2 10M11 12h10.5M2 19l1.65 1.65L7.2 17M11 19h10.5" />
      );
    case 'link':
      return <path d="M2.5 7.25h19M17.5 3.25l4 4-4 4M21.5 16.75h-19M6.5 12.75l-4 4 4 4" />;
    case 'file':
      return (
        <>
          <rect x="1.8" y="3.65" width="20.4" height="16.7" rx="3.6" />
          <path d="m6 8.6 3.6 3.4L6 15.4m6.3 0h5.3" />
        </>
      );
    case 'settings':
      return (
        <path
          fill={fill}
          fillRule="evenodd"
          strokeWidth="1.75"
          d="M10.55 1.75h2.9l.56 2.46a8 8 0 0 1 2.09.87l2.14-1.35 2.03 2.03-1.35 2.14a8 8 0 0 1 .87 2.09l2.46.56v2.9l-2.46.56a8 8 0 0 1-.87 2.09l1.35 2.14-2.03 2.03-2.14-1.35a8 8 0 0 1-2.09.87l-.56 2.46h-2.9l-.56-2.46a8 8 0 0 1-2.09-.87l-2.14 1.35-2.03-2.03 1.35-2.14a8 8 0 0 1-.87-2.09l-2.46-.56v-2.9l2.46-.56a8 8 0 0 1 .87-2.09L3.73 5.76l2.03-2.03L7.9 5.08a8 8 0 0 1 2.09-.87z M15.7 12a3.7 3.7 0 1 1-7.4 0 3.7 3.7 0 1 1 7.4 0"
        />
      );
  }
}

export function IphoneTabIcon({ id, selected }: { id: NavIconId; selected: boolean }) {
  return (
    <svg
      aria-hidden
      className="shrink-0"
      viewBox="0 0 24 24"
      width={23}
      height={23}
      fill="none"
      stroke="currentColor"
      strokeWidth={selected ? 2.25 : 1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {symbol(id, selected)}
    </svg>
  );
}
