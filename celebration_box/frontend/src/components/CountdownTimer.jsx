import React, { useState, useEffect } from 'react';

export default function CountdownTimer({ endDate, label = 'Sale ends in' }) {
  const [remaining, setRemaining] = useState(null);

  useEffect(() => {
    const target = new Date(endDate).getTime();

    const tick = () => {
      const diff = target - Date.now();
      if (diff <= 0) {
        setRemaining({ days: 0, hours: 0, minutes: 0, seconds: 0, ended: true });
        return;
      }
      setRemaining({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
        ended: false,
      });
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [endDate]);

  if (!remaining) return null;

  if (remaining.ended) {
    return <p className="text-xs uppercase tracking-widest text-white/80">Offer ended</p>;
  }

  const blocks = [
    { v: remaining.days, l: 'Days' },
    { v: remaining.hours, l: 'Hrs' },
    { v: remaining.minutes, l: 'Min' },
    { v: remaining.seconds, l: 'Sec' },
  ];

  return (
    <div className="space-y-2">
      <p className="text-[10px] uppercase tracking-widest text-white/90 font-semibold">{label}</p>
      <div className="flex gap-2">
        {blocks.map((b) => (
          <div
            key={b.l}
            className="bg-black/30 backdrop-blur-sm border border-white/20 rounded-lg px-2.5 py-1.5 text-center min-w-[52px]"
          >
            <div className="text-lg font-bold text-white leading-none">{String(b.v).padStart(2, '0')}</div>
            <div className="text-[9px] uppercase text-white/70">{b.l}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
