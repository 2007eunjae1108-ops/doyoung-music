import { useState } from 'react';
import StatusBar from './StatusBar';
import { ALBUMS } from './albums';
import './MusicApp.css';

// 발매일 표시: date('YYYY-MM-DD')가 있으면 날짜까지, 없으면 연도만
const fmt = (a) => {
  if (!a.date) return `${a.year}년`;
  const [y, mo, d] = a.date.split('-').map(Number);
  return `${y}년 ${mo}월 ${d}일`;
};
const ARTIST_PHOTO = '/artist/doyoung.jpg';
const ORDER = ['정규', '미니', '싱글', 'OST']; // 플레이리스트 순서 (여기 없는 종류는 맨 뒤에 자동으로 붙음)

// 발매순(오래된 것 먼저) / 최신순
const when = (a) => a.date || `${a.year}`;
const NEW = [...ALBUMS].sort((x, y) => when(y).localeCompare(when(x))); // 최신순(나중에 나온 것 먼저)
const OLD = NEW; // 앨범·플레이리스트·노래도 같은 순서 (이름은 그대로 뒀어요)
const typesOf = (a) => [].concat(a.type); // type이 '싱글' 하나여도, ['싱글', 'OST'] 여러 개여도 돼요
const TYPES = [...new Set([...ORDER, ...ALBUMS.flatMap(typesOf)])].filter((t) => ALBUMS.some((a) => typesOf(a).includes(t)));
const SONGS = OLD.flatMap((a) => a.tracks.map((t, i) => ({ ...t, album: a, i })));

function Cover({ a }) {
  return a.cover
    ? <img className="cv" src={a.cover} alt={a.title} />
    : <div className="cv" style={{ background: `linear-gradient(135deg, ${a.colors[0]}, ${a.colors[1]})` }}><span>{a.title}</span></div>;
}

const Ico = ({ children }) => (
  <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{children}</svg>
);
const TABS = [
  ['홈', <path d="M4 11l8-7 8 7v8.5a1 1 0 0 1-1 1h-4.5V14h-5v6.5H5a1 1 0 0 1-1-1z" />],
  ['둘러보기', <><rect x="4" y="4" width="6.5" height="6.5" rx="1.5" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" /></>],
  ['라디오', <><circle cx="12" cy="12" r="2" /><path d="M8 8a5.7 5.7 0 0 0 0 8M16 8a5.7 5.7 0 0 1 0 8M5.2 5.2a9.7 9.7 0 0 0 0 13.6M18.8 5.2a9.7 9.7 0 0 1 0 13.6" /></>],
  ['보관함', <><path d="M9.5 17.5V6.5l9-2v11" /><circle cx="7" cy="17.5" r="2.5" /><circle cx="16" cy="15.5" r="2.5" /></>],
  ['검색', <><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5L20.5 20.5" /></>],
];

// 보관함 메뉴 (다운로드됨은 뺌)
const MENU = [
  ['플레이리스트', 'playlists', <><path d="M3 6h10M3 11h10M3 16h6" /><path d="M17 17V8l4-1v9" /><circle cx="15" cy="17" r="2" /><circle cx="19" cy="16" r="2" /></>],
  ['아티스트', 'artists', <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></>],
  ['앨범', 'albums', <><rect x="5" y="3.5" width="14" height="4" rx="1" /><rect x="4" y="9" width="16" height="11.5" rx="2" /></>],
  ['노래', 'songs', <><path d="M9 18V5l10-2v13" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="16.5" cy="16" r="2.5" /></>],
];

const titleOf = (s) => ({ playlists: '플레이리스트', artists: '아티스트', albums: '앨범', songs: '노래', artist: '도영' }[s.t] || s.type || '보관함');

// 애플 뮤직 스타일 보관함: 메뉴 + 최근 추가된 항목 → 각 목록 → 앨범 상세 → 미니 플레이어 (실제 재생은 없음)
export default function MusicApp({ onHome }) {
  const [stack, setStack] = useState([]); // 열려 있는 화면들 (비어 있으면 보관함 첫 화면)
  const [now, setNow] = useState(null); // { albumId, i, on }
  const top = stack[stack.length - 1];
  const album = top && top.t === 'album' ? ALBUMS.find((a) => a.id === top.id) : null;
  const nowAlbum = now && ALBUMS.find((a) => a.id === now.albumId);
  const prev = stack.length > 1 ? (stack[stack.length - 2].t === 'album' ? '앨범' : titleOf(stack[stack.length - 2])) : '보관함';

  const push = (s) => setStack([...stack, s]);
  const back = () => setStack(stack.slice(0, -1));
  const play = (a, i) => {
  setNow({ albumId: a.id, i, on: true });
  const url = (a.tracks[i] && a.tracks[i].yt) || a.yt;
  if (url) window.open(url, '_blank', 'noopener,noreferrer');
};
  const next = () => setNow((n) => ({ ...n, i: (n.i + 1) % nowAlbum.tracks.length, on: true }));

  const backBtn = (
    <button className="mu-back" onClick={back}>
      <svg viewBox="5 2 12 20" width="10" height="20" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M15 4L7 12l8 8" /></svg>{prev}
    </button>
  );

  const grid = (list) => (
    <div className="mu-grid">
      {list.map((a) => (
        <button key={a.id} onClick={() => push({ t: 'album', id: a.id })}>
          <Cover a={a} /><b>{a.title}</b><small>도영</small>
        </button>
      ))}
    </div>
  );

  const sub = () => {
    switch (top.t) {
      case 'playlists':
        return (
          <ul className="mu-pl">
            {TYPES.map((type) => {
              const list = OLD.filter((a) => typesOf(a).includes(type));
              return (
                <li key={type} onClick={() => push({ t: 'playlist', type })}>
                  <div className="mu-th"><Cover a={list[0]} /></div>
                  <div><b>{type}</b><small>앨범 {list.length}개</small></div>
                </li>
              );
            })}
          </ul>
        );
      case 'playlist':
        return grid(OLD.filter((a) => typesOf(a).includes(top.type)));
      case 'artists':
        return (
          <ul className="mu-pl">
            <li onClick={() => push({ t: 'artist' })}>{ARTIST_PHOTO ? <img className="mu-av" src={ARTIST_PHOTO} alt="도영" /> : <span className="mu-av">도</span>}<div><b className="mu-aname">도영</b></div></li>
          </ul>
        );
      case 'artist':
      case 'albums':
        return grid(OLD);
      case 'songs':
        return (
          <ul className="mu-songs">
            {SONGS.map((s, k) => (
              <li key={k} className={now && now.albumId === s.album.id && now.i === s.i ? 'on' : ''} onClick={() => play(s.album, s.i)}>
                <div className="mu-th"><Cover a={s.album} /></div>
                <div><b>{s.title}</b><small>{s.album.title}{s.credit ? ` · ${s.credit.join(' · ')} 참여` : ''}</small></div>
                <span className="t">{s.time}</span>
              </li>
            ))}
          </ul>
        );
      default:
        return null;
    }
  };

  return (
    <section className="appview musicapp">
      <StatusBar />
      <div className="mu-body">
        {album ? (
          <div className="mu-detail">
            {backBtn}
            <div className="mu-cover"><Cover a={album} /></div>
            <h2>{album.title}</h2>
            <p className="mu-artist">도영</p>
            <p className="mu-meta">{typesOf(album).join(' · ')} · {fmt(album)}</p>
            <div className="mu-btns">
              <button onClick={() => play(album, 0)}>
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z" /></svg>재생
              </button>
              <button onClick={() => play(album, Math.floor(Math.random() * album.tracks.length))}>
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5" /></svg>임의 재생
              </button>
            </div>
            <ol className="mu-tracks">
              {album.tracks.map((t, i) => (
                <li key={i} className={now && now.albumId === album.id && now.i === i ? 'on' : ''} onClick={() => play(album, i)}>
                  <span className="n">{i + 1}</span>
                  <div><b>{t.title}</b>{t.credit && <small>{t.credit.join(' · ')} 참여</small>}</div>
                  <span className="t">{t.time}</span>
                </li>
              ))}
            </ol>
          </div>
        ) : top ? (
          <div className="mu-lib">
            {backBtn}
            <h1>{titleOf(top)}</h1>
            {sub()}
          </div>
        ) : (
          <div className="mu-lib">
          <div className="mu-head"><h1>보관함</h1></div>
            <ul className="mu-menu">
              {MENU.map(([label, t, icon]) => (
                <li key={t} onClick={() => push({ t })}><Ico>{icon}</Ico>{label}</li>
              ))}
            </ul>
            <h3 className="mu-recent">최근 추가된 항목</h3>
            {grid(NEW)}
          </div>
        )}
      </div>

      {now && (
        <div className="mu-mini">
          <div className="mu-thumb"><Cover a={nowAlbum} /></div>
          <b>{nowAlbum.tracks[now.i].title}</b>
          <button className="mi mi-play" onClick={() => setNow({ ...now, on: !now.on })} aria-label="재생/일시정지">
  {now.on
    ? <svg viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="4" width="5" height="16" rx="1.6" /><rect x="14" y="4" width="5" height="16" rx="1.6" /></svg>
    : <svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M7 5v14l12-7z" /></svg>}
</button>
<button className="mi mi-next" onClick={next} aria-label="다음 곡">
  <svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M3 5.5v13l9-6.5zM12.5 5.5v13l9-6.5z" /></svg>
</button>
        </div>
      )}

      <div className="mu-tabs">
        {TABS.map(([label, icon]) => (
          <span key={label} className={label === '보관함' ? 'on' : ''}><Ico>{icon}</Ico>{label}</span>
        ))}
      </div>
      <button className="bar bar-btn" aria-label="홈으로" onClick={onHome} />
    </section>
  );
}
