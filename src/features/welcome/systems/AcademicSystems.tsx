import { ArrowUpRight, BadgeCheck, ClipboardCheck, FolderOpen, Send, Users, UsersRound } from "lucide-react";
import { PerspectiveGallery, type GalleryItem } from "@/components/ui/perspective-gallery";

/**
 * ระบบงานวิชาการ (หน้าเยี่ยมชม) — ลิงก์ไปยังระบบภายนอกที่โรงเรียนใช้งาน (Google Apps Script / Padlet)
 * เปิดในแท็บใหม่ · ไม่ส่งข้อมูลใดจากหน้านี้ · ลิงก์ Padlet ตัดพารามิเตอร์ติดตาม (fbclid) ออกแล้ว
 */
const LOGO = "/school-logo.png";
const SYSTEMS: GalleryItem[] = ([
  { title: "ระบบนิเทศ ver.1", subtitle: "นิเทศการจัดการเรียนการสอน", meta: "Google Apps Script", hue: 255, icon: ClipboardCheck,
    href: "https://script.google.com/macros/s/AKfycbxYH1YekHJiefcuZ5Cmn3fEd-CoOrngKHnqWyAh_FCS5VpOus-k6CxqqQd2hxe4J22N/exec" },
  { title: "ระบบนิเทศ ver.2", subtitle: "นิเทศการจัดการเรียนการสอน ฉบับปรับปรุง", meta: "Google Apps Script", hue: 185, icon: BadgeCheck, badge: "ฉบับปรับปรุง",
    href: "https://script.google.com/macros/s/AKfycbwDMiH-Z25sHhAQbK8ZgOkUCkzf9hQw2eGJOqIhAZdVBpvsKsuH5g70lajOHSQ_7wEg/exec" },
  { title: "ระบบคลังสื่อ", subtitle: "คลังสื่อการเรียนการสอน", meta: "Google Apps Script", hue: 75, icon: FolderOpen,
    href: "https://script.google.com/macros/s/AKfycbxpcekdurBwoQZyCmXt3sgaLM4leGlqt1glvi5ntgc5DpBKWyW-GMqfTtW8eEWfTRox/exec" },
  { title: "ระบบชุมนุม", subtitle: "กิจกรรมชุมนุม", meta: "Google Apps Script", hue: 15, icon: Users,
    href: "https://script.google.com/macros/s/AKfycby3I0lQaBLcEFTTQ3kc706VkJ0UPVv7bN75BbxNCKm4wHsVjnBORK3Defzt-SyU6eSf/exec" },
  { title: "ระบบ PLC", subtitle: "ชุมชนแห่งการเรียนรู้ทางวิชาชีพ (PLC)", meta: "Google Apps Script", hue: 140, icon: UsersRound,
    href: "https://script.google.com/macros/s/AKfycbyBO1PaxCq1rcFeqWGf3uuwdWrbMymFx_2bxJIthfHOkHQYFDKQi0zEoPlYl7-BD52t/exec" },
  { title: "ส่งงานวิชาการ", subtitle: "ช่องทางส่งงานวิชาการของครู", meta: "Padlet", hue: 300, icon: Send,
    href: "https://padlet.com/teach84/padlet-77lat3pjq8p5ilnk" },
] as GalleryItem[]).map((it) => ({ ...it, logo: LOGO }));

export function AcademicSystems() {
  return (
    <>
    <PerspectiveGallery
      title="ระบบงานวิชาการ"
      items={SYSTEMS}
      openLabel="เปิดระบบ"
      header={
        <div className="w-full">
          <p className="label">Academic Systems</p>
          <h2 className="section__title">ระบบงาน<em>วิชาการ</em></h2>
          <p className="visit__lede">ระบบที่ฝ่ายวิชาการโรงเรียนสักงามวิทยาใช้งาน · กดการ์ดด้านข้างเพื่อเลื่อนมาตรงกลาง แล้วกด “เปิดระบบ” หรือกดชื่อระบบด้านล่างเพื่อเปิดได้ทันที</p>
        </div>
      }
    />
    <ul className="sys-quick" aria-label="เปิดระบบโดยตรง">
      {SYSTEMS.map((s) => {
        const Icon = s.icon;
        return (
          <li key={s.title}>
            <a href={s.href} target="_blank" rel="noopener noreferrer" style={{ ["--h" as string]: s.hue }}>
              {Icon && <Icon aria-hidden="true" />}<span>{s.title}</span><ArrowUpRight className="sys-quick__go" aria-hidden="true" />
            </a>
          </li>
        );
      })}
    </ul>
    </>
  );
}
