import { useEffect, useState } from 'react';

// 상태바에 보이는 값: 숫자/true·false만 바꾸세요
const BATTERY = 100; // 배터리 숫자 (항상 100)
const MUTED = true; // 무음(종 모양 표시) 켜기/끄기

export function useNow() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return now;
}

export const clockText = (d) =>
  `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`;

// 무음 종 (사선 주변이 살짝 비어 보임)
const Bell = () => (
  <svg className="sb-bell" viewBox="0 0 24 24" width="15" height="15" aria-label="무음">
    <mask id="sb-bell"><rect width="24" height="24" fill="#fff" /><path d="M4 3.5l16 17" stroke="#000" strokeWidth="4.6" /></mask>
    <path mask="url(#sb-bell)" fill="currentColor" d="M12 2.5a5.5 5.5 0 0 0-5.5 5.5v3.7L4.7 15.5a1 1 0 0 0 .9 1.5h12.8a1 1 0 0 0 .9-1.5L17.5 11.7V8A5.5 5.5 0 0 0 12 2.5zM9.8 18.5a2.3 2.3 0 0 0 4.4 0z" />
    <path d="M4 3.5l16 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const Signal = () => (
  <svg className="sb-sig" viewBox="0 0 18 12" width="18" height="12" fill="currentColor" aria-label="신호">
    <rect x="0" y="8" width="3" height="4" rx=".8" /><rect x="5" y="5.5" width="3" height="6.5" rx=".8" />
    <rect x="10" y="3" width="3" height="9" rx=".8" /><rect x="15" y="0" width="3" height="12" rx=".8" />
  </svg>
);

const Wifi = () => (
  <svg className="sb-wifi" viewBox="0 0 20 15" width="18" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-label="와이파이">
    <path d="M1.5 5.2a12 12 0 0 1 17 0" /><path d="M4.6 8.4a7.6 7.6 0 0 1 10.8 0" /><path d="M7.7 11.4a3.2 3.2 0 0 1 4.6 0" />
    <circle cx="10" cy="13.4" r=".6" fill="currentColor" />
  </svg>
);

// 숫자가 들어 있는 배터리 (숫자 부분은 뚫려 있어서 어떤 배경에서도 보임)
const Battery = ({ level }) => (
  <svg className="sb-bat" viewBox="0 0 30 13" width="30" height="13" aria-label="배터리">
    <mask id="sb-batt"><rect width="27" height="13" rx="4" fill="#fff" /><text x="13.5" y="10.4" textAnchor="middle" fontSize={level >= 100 ? 9.2 : 10.5} fontWeight="700" fill="#000">{level}</text></mask>
    <rect width="27" height="13" rx="4" fill="currentColor" mask="url(#sb-batt)" />
    <rect x="28" y="4" width="1.8" height="5" rx=".9" fill="currentColor" opacity=".45" />
  </svg>
);

export default function StatusBar() {
  const now = useNow();
  return (
    <div className="status">
      <span className="sb-l">{clockText(now)}{MUTED && <Bell />}</span>
      <span className="status-r"><Signal /><Wifi /><Battery level={BATTERY} /></span>
    </div>
  );
}
