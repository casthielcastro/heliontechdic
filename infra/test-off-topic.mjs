// Unit tests for the off-topic sentinel (no AWS). Run: bun infra/test-off-topic.mjs
import { isOffTopicResponse, googleSearchUrl, offTopicCopy, OFF_TOPIC_SENTINEL } from "../src/lib/off-topic.ts";

let fail = 0;
const check = (name, ok, info) => { console.log(ok ? "OK  " : "FAIL", name, info ?? ""); if (!ok) fail++; };

const yes = [
  "FORA_DE_ESCOPO",
  "FORA_DE_ESCOPO.",
  "FORA_DE_ESCOPO!",
  "  FORA_DE_ESCOPO  \n",
  "`FORA_DE_ESCOPO`",
  "**FORA_DE_ESCOPO**",
  "```\nFORA_DE_ESCOPO\n```",
  "FORA DE ESCOPO",
  "Fora_de_escopo",
  "Resposta: FORA_DE_ESCOPO",
  '{"fora_de_escopo":true}',
  '{ "fora_de_escopo" : true }',
  '{"fora_de_escopo": true}.',
  "{fora_de_escopo:true}",
];
for (const s of yes) check(`off-topic: ${JSON.stringify(s)}`, isOffTopicResponse(s));

const no = [
  "",
  "Docker é uma plataforma de containers…",
  "Python é uma linguagem de programação.",
  "Um cookie HTTP guarda dados no navegador.",
  "No JavaScript, o escopo de uma variável define onde ela pode ser usada.",
  "Esta função está fora de escopo se for chamada aqui.",
  "O termo está fora do escopo desta API.",
  "Vamos falar sobre FORA_DE_ESCOPO como exemplo de constante e depois explicar Docker em detalhes com vários parágrafos.",
];
for (const s of no) check(`in-scope: ${JSON.stringify(s).slice(0, 60)}`, !isOffTopicResponse(s));

check("sentinel constant", OFF_TOPIC_SENTINEL === "FORA_DE_ESCOPO");
check("google url encodes term", googleSearchUrl("Peido") === "https://www.google.com/search?q=Peido");
check("google url encodes space", googleSearchUrl("  máquina virtual ") === "https://www.google.com/search?q=m%C3%A1quina%20virtual");

const sample = offTopicCopy("Peido");
check("copy text (term)", sample.text === 'O termo "Peido" não parece ser de tecnologia, então o HeliOn não vai explicá-lo. Nesse caso, talvez seja melhor pesquisar no Google:');
check("copy link label", sample.linkLabel === 'Pesquisar "Peido" no Google');
check("copy href", sample.href === "https://www.google.com/search?q=Peido");
const other = offTopicCopy("Banana");
check("copy is dynamic (not hardcoded)", other.text.includes('"Banana"') && !other.text.includes("Peido") && other.linkLabel === 'Pesquisar "Banana" no Google');

const img = offTopicCopy("  ");
check("copy text (image)", img.text === "Essa imagem não parece ser de tecnologia, então o HeliOn não vai explicá-la. Nesse caso, talvez seja melhor pesquisar no Google:");
check("copy image link label", img.linkLabel === "Pesquisar no Google");
check("copy image href", img.href === "https://www.google.com/");
check("image copy has no quoted term", !img.text.includes('"') && !img.linkLabel.includes('"'));

process.exit(fail ? 1 : 0);
