import React from 'react';

/**
 * Soft bokeh-style mesh (pink · lavender · dusty blue · cream) — low contrast, slowly moving.
 */
export default function HomeAmbientBackground() {
  return (
    <div className="home-ambient-bg absolute inset-0 z-0 pointer-events-none overflow-hidden" aria-hidden>
      <div className="home-ambient-mesh" />
      <div className="home-ambient-orb home-ambient-orb--blue" />
      <div className="home-ambient-orb home-ambient-orb--pink" />
      <div className="home-ambient-orb home-ambient-orb--magenta" />
      <div className="home-ambient-orb home-ambient-orb--cream" />
      <div className="home-ambient-orb home-ambient-orb--peach" />
      <div className="home-ambient-veil" />
    </div>
  );
}
