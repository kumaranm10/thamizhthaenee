import { build } from "@thaenee/sheets/book.ts";
import { pdfFile } from "@thaenee/sheets/file.ts";
import { MATHS } from "@thaenee/sheets/maths.ts";
import { FILES } from "../../data/books";
export const getStaticPaths = () => Object.keys(FILES).map((file) => ({ params: { file } }));
export const GET = ({ params }: { params: { file: string } }) => {
  const f = FILES[params.file]!;
  return pdfFile(build(MATHS.find((k) => k.id === f.kind)!, { pages: f.pages, table: f.table, answers: true, seed: 2027 }, "Maths"));
};
