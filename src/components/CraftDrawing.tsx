import type { ReactNode } from 'react'
import type { CraftDrawing as Kind } from '@/content/sections'

/**
 * Six fine line drawings, one for each step of making a cup. They stand in on the
 * craft strip until its photographs are supplied, and are drawn in the accent colour.
 */
export function CraftDrawing({ kind }: { kind: Kind }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {DRAWINGS[kind]}
    </svg>
  )
}

const DRAWINGS: Record<Kind, ReactNode> = {
  // Three roasted beans, each with its centre crease.
  beans: (
    <>
      <g transform="rotate(-28 44 52)">
        <ellipse cx="44" cy="52" rx="15" ry="22" />
        <path d="M44 31c-6 8 6 13 0 21s6 13 0 21" />
      </g>
      <g transform="rotate(34 80 60)">
        <ellipse cx="80" cy="60" rx="14" ry="20.5" />
        <path d="M80 40.5c-5.5 7.5 5.5 12 0 19.5s5.5 12 0 19.5" />
      </g>
      <g transform="rotate(-78 56 90)">
        <ellipse cx="56" cy="90" rx="10.5" ry="16" />
        <path d="M56 75c-4.5 6 4.5 9.500 0 15s4.500 9.500 0 15" />
      </g>
    </>
  ),

  // A hopper and burr housing above a portafilter catching the grounds.
  grind: (
    <>
      <path d="M40 16h40l-7 26H47z" />
      <path d="M44 16v-4h32v4" />
      <rect x="45" y="42" width="30" height="20" />
      <path d="M53 62l2 7h10l2-7" />
      <path d="M60 73v2M56.500 76v2M63.500 76.500v2M60 80v2.500M57 83v2M63 83.500v2" />
      <path d="M41 90h38v5c0 6-5 10-11 10H52c-6 0-11-4-11-10z" />
      <path d="M79 93h24" />
      <path d="M103 90.500v5" />
      <path d="M46 90c4-3 9-4 14-4s10 1 14 4" />
    </>
  ),

  // A portafilter locked into the group head, two streams falling into the cup.
  extract: (
    <>
      <path d="M30 14h60v14H30z" />
      <path d="M38 28v6h44v-6" />
      <path d="M40 34h40v6c0 5-4 9-9 9H49c-5 0-9-4-9-9z" />
      <path d="M80 37h26" />
      <path d="M106 34.500v5" />
      <path d="M53 49v5M67 49v5" />
      <path d="M53 58v20M67 58v20" strokeDasharray="1 3.500" />
      <path d="M40 80h40l-3 17c-1 4-4 7-9 7H52c-5 0-8-3-9-7z" />
      <path d="M80 84c7-1 10 3 9 7s-5 6-10 5" />
      <path d="M34 108h52" />
    </>
  ),

  // A milk pitcher under the steam wand, steam curling away.
  steam: (
    <>
      <path d="M84 10v30c0 4-3 6-6 8L66 58" />
      <path d="M66 58l-3 4" />
      <path d="M36 54l-5-6h7l4 6" />
      <path d="M36 54h44l-4 46c0 3-3 6-6 6H46c-3 0-6-3-6-6z" />
      <path d="M80 62c11 0 15 7 14 15s-7 13-16 13" />
      <path d="M41 68c6 3 12 3 18 0s12-3 18 0" />
      <path d="M48 44c-4-5 4-8 0-13s4-8 0-13" />
      <path d="M60 40c-3-4 3-7 0-11s3-7 0-11" />
    </>
  ),

  // The pitcher tipped over a tilted cup, a rosetta forming on the surface.
  pour: (
    <>
      <g transform="rotate(38 76 34)">
        <path d="M58 16h34l-3 34c0 3-3 5-6 5H67c-3 0-6-2-6-5z" />
        <path d="M58 16l-6-5h8l3 5" />
        <path d="M92 24c8 0 11 5 10 11s-5 9-12 9" />
      </g>
      <path d="M49 40c-1 8-1 16 2 24" strokeDasharray="1 3.500" />
      <g transform="rotate(-8 58 86)">
        <ellipse cx="58" cy="72" rx="30" ry="9" />
        <path d="M28 72c0 20 12 34 30 34s30-14 30-34" />
        <path d="M88 78c9-1 13 4 12 10s-7 9-15 8" />
        <path d="M58 66v12" />
        <path d="M58 68c-5 0-9 1-12 3M58 68c5 0 9 1 12 3M58 72c-4 0-7 1-10 2.500M58 72c4 0 7 1 10 2.500M58 76c-3 0-5 0.500-7 1.500M58 76c3 0 5 0.500 7 1.500" />
      </g>
    </>
  ),

  // The finished cup on its saucer, spoon on the right, a thread of steam.
  cup: (
    <>
      <path d="M54 34c-4-5 4-8 0-13s4-8 0-13" />
      <path d="M66 36c-3-4 3-7 0-11s3-6 0-10" />
      <ellipse cx="58" cy="52" rx="28" ry="7.500" />
      <path d="M30 52c0 22 10 36 28 36s28-14 28-36" />
      <path d="M86 58c10-1 14 4 13 11s-8 11-17 10" />
      <path d="M58 48v8M58 49.500c-5 0-9 1-12 2.500M58 49.500c5 0 9 1 12 2.500M58 53.500c-3 0-6 0.500-8 1.500M58 53.500c3 0 6 0.500 8 1.500" />
      <path d="M18 92c0 8 18 14 40 14s40-6 40-14" />
      <path d="M18 92c0-3 4-5 10-7M98 92c0-3-4-5-10-7" />
      <path d="M100 100l12 7" />
      <ellipse cx="97.500" cy="98.500" rx="4.500" ry="2.800" transform="rotate(30 97.500 98.500)" />
    </>
  ),
}
