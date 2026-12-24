import { HOME, SUBJECTS } from "@thaenee/catalog";
/** Machine-readable list of the learning sites. Fields are only ever added, never renamed or removed. */
export const GET = () =>
  new Response(
    JSON.stringify(
      {
        schemaVersion: 1,
        name: "Thamizh Thaenee",
        home: HOME,
        languages: ["ta", "en"],
        free: true,
        signUpRequired: false,
        subjects: SUBJECTS.map((s) => ({ id: s.id, name: { ta: s.ta, en: s.en }, description: s.about, ages: s.ages, interfaceLanguage: s.id === "tamil" ? "ta" : "en", status: s.status, url: s.status === "open" ? s.url : null, guide: s.status === "open" ? `${s.url}llms.txt` : null })),
      },
      null,
      2,
    ),
    { headers: { "Content-Type": "application/json; charset=utf-8" } },
  );
