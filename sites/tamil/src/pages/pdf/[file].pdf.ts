import { pdfFile } from "@thaenee/sheets/file.ts";
import { type Stroke, TAMIL, tamilBook } from "@thaenee/sheets/tamil.ts";
import STROKES from "../../data/strokes.json";
import { FILES } from "../../data/books";
export const getStaticPaths = () => Object.keys(FILES).map((file) => ({ params: { file } }));
export const GET = ({ params }: { params: { file: string } }) => pdfFile(tamilBook(TAMIL.find((k) => k.id === FILES[params.file])!, STROKES as unknown as Record<string, Stroke>, { seed: 1 }));
