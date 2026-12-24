// Letters from tamil-letter-tracing; vowels recorded there, consonants (இக், இங்…) by ElevenLabs "Harini", Dec 2026.
export type Group = "uyir" | "mei" | "aytham";
export interface Letter { id: string; char: string; group: Group; order: number; audio: string | null }

export const LETTERS: Letter[] = [
  {
    "id": "uyir_a",
    "char": "அ",
    "group": "uyir",
    "order": 1,
    "audio": "/audio/uyir_a.mp3"
  },
  {
    "id": "uyir_aa",
    "char": "ஆ",
    "group": "uyir",
    "order": 2,
    "audio": "/audio/uyir_aa.mp3"
  },
  {
    "id": "uyir_i",
    "char": "இ",
    "group": "uyir",
    "order": 3,
    "audio": "/audio/uyir_i.mp3"
  },
  {
    "id": "uyir_ii",
    "char": "ஈ",
    "group": "uyir",
    "order": 4,
    "audio": "/audio/uyir_ii.mp3"
  },
  {
    "id": "uyir_u",
    "char": "உ",
    "group": "uyir",
    "order": 5,
    "audio": "/audio/uyir_u.mp3"
  },
  {
    "id": "uyir_uu",
    "char": "ஊ",
    "group": "uyir",
    "order": 6,
    "audio": "/audio/uyir_uu.mp3"
  },
  {
    "id": "uyir_e",
    "char": "எ",
    "group": "uyir",
    "order": 7,
    "audio": "/audio/uyir_e.mp3"
  },
  {
    "id": "uyir_ee",
    "char": "ஏ",
    "group": "uyir",
    "order": 8,
    "audio": "/audio/uyir_ee.mp3"
  },
  {
    "id": "uyir_ai",
    "char": "ஐ",
    "group": "uyir",
    "order": 9,
    "audio": "/audio/uyir_ai.mp3"
  },
  {
    "id": "uyir_o",
    "char": "ஒ",
    "group": "uyir",
    "order": 10,
    "audio": "/audio/uyir_o.mp3"
  },
  {
    "id": "uyir_oo",
    "char": "ஓ",
    "group": "uyir",
    "order": 11,
    "audio": "/audio/uyir_oo.mp3"
  },
  {
    "id": "uyir_au",
    "char": "ஔ",
    "group": "uyir",
    "order": 12,
    "audio": "/audio/uyir_au.mp3"
  },
  {
    "id": "aytham",
    "char": "ஃ",
    "group": "aytham",
    "order": 1,
    "audio": "/audio/aytham.mp3"
  },
  {
    "id": "mei_k",
    "char": "க்",
    "group": "mei",
    "order": 1,
    "audio": "/audio/mei_k.mp3"
  },
  {
    "id": "mei_ng",
    "char": "ங்",
    "group": "mei",
    "order": 2,
    "audio": "/audio/mei_ng.mp3"
  },
  {
    "id": "mei_c",
    "char": "ச்",
    "group": "mei",
    "order": 3,
    "audio": "/audio/mei_c.mp3"
  },
  {
    "id": "mei_nj",
    "char": "ஞ்",
    "group": "mei",
    "order": 4,
    "audio": "/audio/mei_nj.mp3"
  },
  {
    "id": "mei_tt",
    "char": "ட்",
    "group": "mei",
    "order": 5,
    "audio": "/audio/mei_tt.mp3"
  },
  {
    "id": "mei_nn",
    "char": "ண்",
    "group": "mei",
    "order": 6,
    "audio": "/audio/mei_nn.mp3"
  },
  {
    "id": "mei_th",
    "char": "த்",
    "group": "mei",
    "order": 7,
    "audio": "/audio/mei_th.mp3"
  },
  {
    "id": "mei_n",
    "char": "ந்",
    "group": "mei",
    "order": 8,
    "audio": "/audio/mei_n.mp3"
  },
  {
    "id": "mei_p",
    "char": "ப்",
    "group": "mei",
    "order": 9,
    "audio": "/audio/mei_p.mp3"
  },
  {
    "id": "mei_m",
    "char": "ம்",
    "group": "mei",
    "order": 10,
    "audio": "/audio/mei_m.mp3"
  },
  {
    "id": "mei_y",
    "char": "ய்",
    "group": "mei",
    "order": 11,
    "audio": "/audio/mei_y.mp3"
  },
  {
    "id": "mei_r",
    "char": "ர்",
    "group": "mei",
    "order": 12,
    "audio": "/audio/mei_r.mp3"
  },
  {
    "id": "mei_l",
    "char": "ல்",
    "group": "mei",
    "order": 13,
    "audio": "/audio/mei_l.mp3"
  },
  {
    "id": "mei_v",
    "char": "வ்",
    "group": "mei",
    "order": 14,
    "audio": "/audio/mei_v.mp3"
  },
  {
    "id": "mei_zh",
    "char": "ழ்",
    "group": "mei",
    "order": 15,
    "audio": "/audio/mei_zh.mp3"
  },
  {
    "id": "mei_ll",
    "char": "ள்",
    "group": "mei",
    "order": 16,
    "audio": "/audio/mei_ll.mp3"
  },
  {
    "id": "mei_rr",
    "char": "ற்",
    "group": "mei",
    "order": 17,
    "audio": "/audio/mei_rr.mp3"
  },
  {
    "id": "mei_nnn",
    "char": "ன்",
    "group": "mei",
    "order": 18,
    "audio": "/audio/mei_nnn.mp3"
  }
];

export const VOWELS = LETTERS.filter((l) => l.group === "uyir");
export const CONSONANTS = LETTERS.filter((l) => l.group === "mei");
