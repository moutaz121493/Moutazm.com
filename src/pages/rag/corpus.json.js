// /rag/corpus.json: the public text the Ask pipeline searches (built from the same content as the pages).
import { buildCorpus } from "../../rag/corpus.js";
export function GET() {
  return new Response(JSON.stringify(buildCorpus()), { headers: { "Content-Type": "application/json; charset=utf-8" } });
}
