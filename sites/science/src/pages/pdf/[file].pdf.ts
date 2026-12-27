import { build } from "@thaenee/sheets/book.ts";
import { pdfFile } from "@thaenee/sheets/file.ts";
import { FILES, KINDS } from "../../lib/workbook";
export const getStaticPaths = () => Object.keys(FILES).map((file) => ({ params: { file } }));
export const GET = ({ params }: { params: { file: string } }) => {
  const f = FILES[params.file]!;
  return pdfFile(build(KINDS.find((k) => k.id === f.kind)!, { pages: f.pages, answers: true, seed: 2027 }, "Science"));
};
