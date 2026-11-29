export type Section = {
  id: string;
  href: string;
  title: string;
  hint: string;
  pic: string;
  color: string;
  bg: string;
};

/* Rasmlar sifatida emoji ishlatilgan: har qanday qurilmada rangli ko‘rinadi.
   Keyinroq 3D personaj rasmlari bilan almashtiriladi. */
export const SECTIONS: Section[] = [
  { id: "harflar", href: "/bola/harflar", title: "Harflar", hint: "Alifboni o‘rganamiz", pic: "🔤", color: "#2F6BFF", bg: "#E3EEFF" },
  { id: "raqamlar", href: "/bola/raqamlar", title: "Raqamlar", hint: "Sanashni o‘rganamiz", pic: "🔢", color: "#FF8A2B", bg: "#FFEEDD" },
  { id: "ranglar", href: "/bola/ranglar", title: "Ranglar va shakllar", hint: "Topib ko‘r!", pic: "🎨", color: "#E0469C", bg: "#FDE3F1" },
  { id: "mantiq", href: "/bola/mantiq", title: "Mantiqiy o‘yinlar", hint: "O‘ylab top", pic: "🧩", color: "#7B3FF2", bg: "#EDE4FF" },
  { id: "ertaklar", href: "/bola/ertaklar", title: "Ertaklar", hint: "Tinglaymiz", pic: "📖", color: "#14915F", bg: "#DDF6E9" },
  { id: "rasm", href: "/bola/rasm", title: "Rasm chizish", hint: "Chiz va bo‘ya", pic: "🖍️", color: "#FF5A5F", bg: "#FFE3E4" },
  { id: "musiqa", href: "/bola/musiqa", title: "Musiqa", hint: "Kuy chal", pic: "🎵", color: "#00A3BF", bg: "#DDF5FA" },
  { id: "odob", href: "/bola/odob", title: "Odob va mehr", hint: "Yaxshi bola bo‘lamiz", pic: "💛", color: "#C47D00", bg: "#FFF3CC" },
  { id: "hayvonlar", href: "/bola/hayvonlar", title: "Hayvonlar", hint: "Kim qayerda yashaydi?", pic: "🐮", color: "#5C940D", bg: "#EAF6D8" },
  { id: "vatanim", href: "/bola/vatanim", title: "Vatanim", hint: "O‘zbekistonni bilamiz", pic: "🕌", color: "#1971C2", bg: "#E0EEFF" },
];

export const sectionById = (id: string) => SECTIONS.find((s) => s.id === id);
