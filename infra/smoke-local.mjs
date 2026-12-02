// Local smoke test of the Lambda bundle (no AWS calls): node infra/smoke-local.mjs  (after `bun run build`)
// Invokes .output/server handler with Function URL v2 events: SSR "/", 404 page and a server function with invalid input.
import { readdirSync, readFileSync } from "node:fs";
import { toJSONAsync } from "seroval";
import { handler } from "../.output/server/index.mjs";

const ev = (method, path, body, headers = {}) => ({
  version: "2.0", rawPath: path, rawQueryString: "", headers: { host: "localhost", ...headers },
  requestContext: { http: { method, path, sourceIp: "127.0.0.1", userAgent: "smoke" }, domainName: "localhost" },
  body, isBase64Encoded: false,
});
const ctx = { awsRequestId: "smoke", getRemainingTimeInMillis: () => 25000 };
let fail = 0;
const check = (name, ok, info) => { console.log(ok ? "OK  " : "FAIL", name, info ?? ""); if (!ok) fail++; };

const home = await handler(ev("GET", "/"), ctx);
check("GET / -> 200 + HTML", home.statusCode === 200 && /<html/i.test(home.body) && /HELION|HeliOn/i.test(home.body), home.statusCode);
const nf = await handler(ev("GET", "/rota-que-nao-existe"), ctx);
check("GET /nao-existe -> 404", nf.statusCode === 404, nf.statusCode);
const bad = await handler(ev("POST", "/_serverFn/inexistente", "{}", { "content-type": "application/json" }), ctx);
check("POST /_serverFn/<id invalido> -> 4xx/5xx sem crash", bad.statusCode >= 400 && bad.statusCode < 600, bad.statusCode);
// Server function `humanize` with invalid input (empty term): must hit .validator() and be rejected WITHOUT calling AWS.
const dir = new URL("../.output/server/_ssr/", import.meta.url);
const file = readdirSync(dir).find((f) => f.startsWith("helion.functions-"));
const id = readFileSync(new URL(file, dir), "utf8").match(/id: "([0-9a-f]{64})",\s*name: "humanize"/)?.[1];
check("id da server function humanize encontrado no build", !!id);
if (id) {
  const payload = JSON.stringify(await toJSONAsync({ data: { termo: "", modo: "casual", tamanho: "curta" }, context: {} }));
  const r = await handler(ev("POST", `/_serverFn/${id}`, payload, { "content-type": "application/json", "x-tsr-serverfn": "true" }), ctx);
  check("POST humanize com termo vazio -> rejeitado pelo validator", /Digite um termo/.test(r.body), r.statusCode);
}
process.exit(fail ? 1 : 0);
