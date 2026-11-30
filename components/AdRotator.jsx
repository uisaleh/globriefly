'use client';
import { useEffect, useState } from 'react';

// Shows one of several 300×600 ads. Each visitor is assigned one at random (by weight) the first time,
// and keeps it on later visits, so the audience is split between the ads.
const KEY = 'gb-ad-choice';

function pick(ads) {
  const total = ads.reduce((n, a) => n + (a.weight || 1), 0);
  let r = Math.random() * total;
  for (const a of ads) { r -= a.weight || 1; if (r < 0) return a; }
  return ads[0];
}

export default function AdRotator({ ads: allAds = [] }) {
  const ads = allAds.filter((a) => a.active !== false); // paused ads are skipped, even for visitors who had them
  const [ad, setAd] = useState(null);
  useEffect(() => {
    if (!ads.length) return;
    let chosen = null;
    try { chosen = ads.find((a) => a.id === localStorage.getItem(KEY)); } catch {}
    if (!chosen) {
      chosen = pick(ads);
      try { localStorage.setItem(KEY, chosen.id); } catch {}
    }
    setAd(chosen);
  }, []);
  // Reserve the space before the choice is made so the page doesn't jump.
  if (!ad) return <div className="ad-frame" style={{ width: 300, height: 600 }} aria-hidden="true" />;
  return (
    <iframe
      key={ad.id}
      className="ad-frame"
      src={ad.src}
      title={ad.title}
      width="300"
      height="600"
      loading="lazy"
      scrolling="no"
      data-ad={ad.id}
      sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
    />
  );
}
