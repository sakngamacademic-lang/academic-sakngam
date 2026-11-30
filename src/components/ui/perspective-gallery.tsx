"use client";
import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Perspective gallery — ดัดแปลงจาก 21st.dev
 * เพิ่ม: ไอคอน/ป้าย/ลิงก์ต่อการ์ด · การ์ดที่อยู่กลางเป็นลิงก์เปิดระบบ (แท็บใหม่) การ์ดอื่นกดเพื่อเลื่อนมากลาง
 * ปัดซ้าย-ขวาบนจอสัมผัส · ลูกศรบนแป้นพิมพ์ · ลดการเคลื่อนไหวตามการตั้งค่าผู้ใช้
 */
export type GalleryItem = {
  title: string;
  subtitle: string;
  /** โทนสี (OKLCH hue 0–360) */
  hue: number;
  href?: string;
  icon?: ComponentType<{ className?: string }>;
  /** ป้ายเล็กมุมบน เช่น “ฉบับปรับปรุง” */
  badge?: string;
  /** แหล่ง/แพลตฟอร์ม แสดงใต้ชื่อ */
  meta?: string;
  /** รูปตรา/โลโก้ในช่องมุมซ้ายบน (แทนไอคอน · ไอคอนย้ายไปข้าง meta) */
  logo?: string;
};

const defaults: GalleryItem[] = [
  { title: "Dawn", subtitle: "Warm light, long shadows", hue: 40 },
  { title: "Tide", subtitle: "Slow blues and greens", hue: 200 },
  { title: "Ember", subtitle: "Low glow, high contrast", hue: 20 },
];

export function PerspectiveGallery({
  title = "Your work, front and centre.",
  description = "Move the pointer across the strip, or use the arrow keys.",
  header,
  items = defaults,
  initial,
  openLabel = "เปิดระบบ",
  className,
}: {
  title?: string;
  description?: ReactNode;
  /** แทนหัวเรื่องเริ่มต้นทั้งหมด (ใช้หัวเรื่องของหน้าเอง) */
  header?: ReactNode;
  items?: GalleryItem[];
  initial?: number;
  openLabel?: string;
  className?: string;
}) {
  const [active, setActive] = useState(initial ?? Math.floor(items.length / 2));
  const stage = useRef<HTMLDivElement>(null);
  const pos = useRef(active);
  const target = useRef(active);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const swipe = useRef<{ id: number; x: number; y: number } | null>(null);

  const kick = useRef<() => void>(() => {});

  useEffect(() => {
    target.current = active;
    kick.current();
  }, [active]);

  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const draw = () => {
      const w = Math.min(280, (stage.current?.clientWidth ?? 800) * 0.46);
      cards.current.forEach((el, i) => {
        if (!el) return;
        const d = i - pos.current;
        const a = Math.min(Math.abs(d), 3);
        el.style.transform = `translate3d(${d * w * 0.74}px,0,${-a * 110}px) rotateY(${Math.max(-1, Math.min(1, -d)) * Math.min(a, 1.4) * 38}deg) scale(${1 - a * 0.04})`;
        el.style.opacity = String(1 - Math.min(a / 3.4, 0.85));
        el.style.zIndex = String(100 - Math.round(a * 10));
      });
    };
    const loop = () => {
      pos.current += (target.current - pos.current) * (reduce ? 1 : 0.1);
      if (Math.abs(target.current - pos.current) < 0.001) pos.current = target.current;
      draw();
      // วาดเฉพาะตอนกำลังเลื่อน แล้วหยุด (ไม่กินเครื่องตลอดเวลา)
      raf = pos.current !== target.current ? requestAnimationFrame(loop) : 0;
    };
    kick.current = () => { if (!raf) raf = requestAnimationFrame(loop); };
    draw();
    const onResize = () => draw();
    window.addEventListener("resize", onResize);
    return () => { cancelAnimationFrame(raf); kick.current = () => {}; window.removeEventListener("resize", onResize); };
  }, [items.length]);

  const clamp = (n: number) => Math.max(0, Math.min(items.length - 1, n));
  const btn = "grid size-10 place-items-center rounded-full border border-border bg-background outline-none transition-[background-color,transform,opacity] hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring active:scale-90 disabled:opacity-30";

  return (
    <section
      aria-roledescription="carousel"
      aria-label={title}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") { e.preventDefault(); setActive((a) => clamp(a + 1)); }
        if (e.key === "ArrowLeft") { e.preventDefault(); setActive((a) => clamp(a - 1)); }
      }}
      className={cn("relative flex w-full flex-col items-center overflow-hidden text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset", className)}
    >
      {header ?? (
        <>
          <h2 className="max-w-2xl text-balance text-center text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">{title}</h2>
          <p className="mt-4 text-center text-sm text-muted-foreground">{description}</p>
        </>
      )}

      <div
        ref={stage}
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return;
          const r = e.currentTarget.getBoundingClientRect();
          setActive(clamp(Math.round(((e.clientX - r.left) / r.width) * (items.length - 1))));
        }}
        onPointerDown={(e) => { if (e.pointerType !== "mouse") swipe.current = { id: e.pointerId, x: e.clientX, y: e.clientY }; }}
        onPointerUp={(e) => {
          const s = swipe.current;
          if (!s || s.id !== e.pointerId) return;
          swipe.current = null;
          const dx = e.clientX - s.x, dy = e.clientY - s.y;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) setActive((a) => clamp(a + (dx < 0 ? 1 : -1)));
        }}
        className="relative mt-10 h-[22rem] w-full max-w-5xl touch-pan-y [perspective:1400px] [transform-style:preserve-3d]"
      >
        {items.map((it, i) => {
          const on = i === active;
          const Icon = it.icon;
          const face = (
            <>
              <span aria-hidden="true" className="absolute inset-0 opacity-25 mix-blend-overlay [background-image:repeating-linear-gradient(115deg,transparent_0_14px,rgba(255,255,255,.35)_14px_15px)]" />
              <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/25 to-transparent" />
              {it.badge && <span className="absolute right-4 top-4 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-slate-900 shadow">{it.badge}</span>}
              {it.logo ? (
                <span aria-hidden="true" className="absolute left-5 top-5 grid size-16 place-items-center rounded-2xl bg-white/90 p-1.5 shadow-lg ring-1 ring-white/60">
                  <img src={it.logo} alt="" draggable={false} className="size-full object-contain" />
                </span>
              ) : Icon && (
                <span aria-hidden="true" className="absolute left-5 top-5 grid size-14 place-items-center rounded-2xl bg-white/15 text-white ring-1 ring-white/30 backdrop-blur-sm">
                  <Icon className="size-7" />
                </span>
              )}
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 via-black/30 to-transparent p-5 pt-16 text-white">
                <span className="block text-xl font-semibold leading-snug tracking-tight">{it.title}</span>
                <span className="mt-1 block text-[13px] leading-snug text-white/80">{it.subtitle}</span>
                {(it.meta || (it.logo && Icon)) && <span className="mt-1 flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-white/60">{it.logo && Icon && <Icon className="size-3.5" />}{it.meta}</span>}
                {it.href && (
                  <span className={cn("mt-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[13px] font-semibold text-slate-900 shadow transition-opacity duration-300", on ? "opacity-100" : "opacity-0")}>
                    {openLabel} <ArrowUpRight className="size-4" aria-hidden="true" />
                  </span>
                )}
              </span>
            </>
          );
          const cls = "group relative block size-full overflow-hidden rounded-3xl border border-white/20 text-left shadow-2xl shadow-black/25 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
          const bg = { background: `radial-gradient(120% 90% at 25% 15%, oklch(0.86 0.12 ${it.hue}), transparent 55%), radial-gradient(100% 80% at 85% 90%, oklch(0.52 0.15 ${it.hue + 40}), transparent 60%), oklch(0.3 0.06 ${it.hue + 20})` };
          return (
            <div key={it.title} ref={(el) => { cards.current[i] = el; }} className="absolute left-1/2 top-0 -ml-[min(8.5rem,30vw)] h-full w-[min(17rem,60vw)] will-change-transform">
              {on && it.href
                ? <a href={it.href} target="_blank" rel="noopener noreferrer" aria-label={`${openLabel} ${it.title} (เปิดในแท็บใหม่)`} aria-current="true" className={cls} style={bg}>{face}</a>
                : <button type="button" aria-label={`${it.title}, ${it.subtitle}`} aria-current={on} onClick={() => setActive(i)} className={cls} style={bg}>{face}</button>}
            </div>
          );
        })}
      </div>

      <div className="mt-8 flex items-center gap-4">
        <button type="button" aria-label="ก่อนหน้า" onClick={() => setActive((a) => clamp(a - 1))} disabled={active === 0} className={btn}>
          <ChevronLeft className="size-4" aria-hidden="true" />
        </button>
        <p className="w-16 text-center text-sm tabular-nums text-muted-foreground" aria-live="polite">{active + 1} / {items.length}</p>
        <button type="button" aria-label="ถัดไป" onClick={() => setActive((a) => clamp(a + 1))} disabled={active === items.length - 1} className={btn}>
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

export default PerspectiveGallery;
