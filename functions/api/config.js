import { currentContent } from "../../lib/content.js";
import { json, methodNotAllowed } from "../../lib/http.js";
import { readContent } from "../../lib/store.js";

export async function onRequestGet({ env }) {
  return json({ config: currentContent(await readContent(env)) });
}

export const onRequest = () => methodNotAllowed("GET");
