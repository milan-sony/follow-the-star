/**
 * Small hidden-object drawings, shared by the scenes (where they are hidden) and the hunt
 * checklist (where each one is shown as a small "find this" icon).
 */
import type { ReactNode } from "react";
import { Donkey, Dove, Sheep } from "./nature";
import { Jar, OilLamp } from "./props";
import anim from "./anim.module.css";

export function Scroll({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-11} y={-6} width={22} height={9} rx={2} fill="#efe2c4" stroke="#8a6a3e" strokeWidth={0.8} />
      <circle cx={-11} cy={-1.5} r={4.6} fill="#c9a06a" stroke="#6b4425" strokeWidth={0.8} />
      <circle cx={11} cy={-1.5} r={4.6} fill="#c9a06a" stroke="#6b4425" strokeWidth={0.8} />
      <rect x={-2} y={-6} width={4} height={9} fill="#7a2e3a" />
    </g>
  );
}

export function Coin({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx={6} ry={3.2} fill="#d9dde6" stroke="#8a8f9a" strokeWidth={0.8} />
      <ellipse rx={2.4} ry={1.2} fill="#b8bcc6" />
    </g>
  );
}

export function ToyDonkey({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(0.45)`}>
      <circle cx={-16} cy={2} r={4} fill="#553823" />
      <circle cx={16} cy={2} r={4} fill="#553823" />
      <rect x={-20} y={-6} width={40} height={4} fill="#7a5234" />
      <Donkey x={0} y={-4} s={0.6} />
    </g>
  );
}

export function HangingStar({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <line x1={0} y1={-14} x2={0} y2={-6} stroke="#c9b48a" strokeWidth={0.8} />
      <circle r={9} fill="url(#g-starglow)" />
      <path d="M0 -6 L1.6 -1.6 L6 0 L1.6 1.6 L0 6 L-1.6 1.6 L-6 0 L-1.6 -1.6 Z" fill="#f6d27a" />
    </g>
  );
}

export function Hammer({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(-20)`}>
      <rect x={-1.5} y={-14} width={3} height={16} rx={1} fill="#9a6c45" />
      <rect x={-6} y={-17} width={12} height={5} rx={1} fill="#8a8f9a" stroke="#4a4e58" strokeWidth={0.6} />
    </g>
  );
}

export function Saw({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(-8)`}>
      <path d="M-14 -2 L10 -6 L10 0 L-14 2 Z" fill="#b8bcc6" stroke="#5a5e68" strokeWidth={0.6} />
      <path d="M-14 2 l2 2 l2 -2 l2 2 l2 -2 l2 2 l2 -2 l2 2 l2 -2 l2 2 l2 -2 l2 2" stroke="#5a5e68" strokeWidth={0.6} fill="none" />
      <rect x={10} y={-8} width={7} height={9} rx={2} fill="#9a6c45" />
    </g>
  );
}

export function Chisel({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(30)`}>
      <rect x={-1.6} y={-12} width={3.2} height={9} rx={1} fill="#9a6c45" />
      <path d="M-1.6 -3 L1.6 -3 L1.2 6 L-1.2 6 Z" fill="#b8bcc6" />
    </g>
  );
}

export function Plane({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-12 0 L12 0 L10 -6 L-10 -6 Z" fill="#9a6c45" stroke="#553823" strokeWidth={0.6} />
      <path d="M-4 -6 Q0 -13 4 -6" fill="#7a5234" />
      <rect x={-1} y={-8} width={2} height={3} fill="#b8bcc6" />
    </g>
  );
}

export function Spindle({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(-25)`}>
      <line x1={0} y1={-12} x2={0} y2={10} stroke="#8a6a3e" strokeWidth={1.6} />
      <ellipse cx={0} cy={4} rx={4.5} ry={2} fill="#9a6c45" />
      <ellipse cx={0} cy={-3} rx={5} ry={6} fill="#efe2c4" stroke="#bfae8a" strokeWidth={0.6} />
    </g>
  );
}

export function Loaf({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={1} rx={9} ry={4} fill="#000" opacity={0.25} />
      <ellipse cx={0} cy={-2} rx={8.5} ry={5} fill="#c98a42" stroke="#8a5a26" strokeWidth={0.7} />
      <path d="M-4 -4 q4 -2 8 0" stroke="#f0c27a" strokeWidth={1} fill="none" />
    </g>
  );
}

export function Bucket({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-12 -18 L12 -18 L9 2 L-9 2 Z" fill="#7a5234" stroke="#3b281b" strokeWidth={1} />
      <path d="M-11 -11 H11 M-10 -4 H10" stroke="#3b281b" strokeWidth={1.2} />
      <path d="M-12 -18 Q0 -34 12 -18" stroke="#3b281b" strokeWidth={1.6} fill="none" />
    </g>
  );
}

export function Bell({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-7 0 Q-8 -14 0 -15 Q8 -14 7 0 Z" fill="#c99a35" stroke="#6b4a12" strokeWidth={0.8} />
      <circle cx={0} cy={1.5} r={2} fill="#6b4a12" />
      <path d="M0 -15 v-4" stroke="#6b4a2e" strokeWidth={1.6} />
    </g>
  );
}

export function StableLantern({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <line x1={x} y1={y - 34} x2={x} y2={y - 12} stroke="#3b281b" strokeWidth={2} />
      <circle cx={x} cy={y} r={26} fill="url(#g-windowhalo)" className={anim.flicker} />
      <path d={`M${x - 7} ${y - 12} h14 l2 18 h-18 z`} fill="#ffd98a" stroke="#5a3a1a" strokeWidth={1.2} />
    </g>
  );
}

/** Each hunt item drawn at the origin, for the checklist icons; [drawing, view box half-size]. */
export const HUNT_ICONS: Record<string, [ReactNode, number]> = {
  "market-hunt:scroll": [<Scroll key="i" x={0} y={1} />, 17],
  "market-hunt:dove": [<Dove key="i" x={-7} y={6} s={1.2} />, 17],
  "market-hunt:lamp": [<OilLamp key="i" x={-2} y={4} s={1.1} />, 17],
  "market-hunt:coin": [<Coin key="i" x={0} y={0} />, 9],
  "market-hunt:toy": [<ToyDonkey key="i" x={0} y={6} />, 16],
  "market-hunt:star": [<HangingStar key="i" x={0} y={3} />, 14],
  "workshop-hunt:hammer": [<Hammer key="i" x={2} y={8} />, 14],
  "workshop-hunt:saw": [<Saw key="i" x={-1} y={1} />, 17],
  "workshop-hunt:chisel": [<Chisel key="i" x={0} y={2} />, 12],
  "workshop-hunt:plane": [<Plane key="i" x={0} y={3} />, 14],
  "nazareth-hunt:jar": [<Jar key="i" x={0} y={12} s={0.8} color="#c8894f" />, 14],
  "nazareth-hunt:spindle": [<Spindle key="i" x={0} y={0} />, 13],
  "nazareth-hunt:loaf": [<Loaf key="i" x={0} y={1} />, 11],
  "sheep-hunt:lamb1": [<Sheep key="i" x={0} y={8} s={0.55} tone={2} still />, 18],
  "sheep-hunt:lamb2": [<Sheep key="i" x={0} y={8} s={0.55} tone={2} still />, 18],
  "sheep-hunt:lamb3": [<Sheep key="i" x={0} y={8} s={0.55} tone={2} still />, 18],
  "sheep-hunt:lamb4": [<Sheep key="i" x={0} y={8} s={0.55} tone={2} still />, 18],
  "sheep-hunt:lamb5": [<Sheep key="i" x={0} y={8} s={0.55} tone={2} still />, 18],
  "stable-hunt:lantern": [<StableLantern key="i" x={0} y={6} />, 17],
  "stable-hunt:dove": [<Dove key="i" x={-10} y={8} s={1.8} />, 24],
  "stable-hunt:bell": [<Bell key="i" x={0} y={8} />, 14],
  "stable-hunt:bucket": [<Bucket key="i" x={0} y={8} />, 18],
};
