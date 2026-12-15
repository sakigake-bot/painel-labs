// Teste: abre money.enc.json com a senha do ambiente (PAINEL_SENHA) e confere que uma senha errada falha. Não imprime a senha.
const fs = require("fs"), path = require("path");
const { decryptJSON } = require("../js/vault.js");
(async () => {
  const enc = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "money.enc.json"), "utf8"));
  const m = await decryptJSON(process.env.PAINEL_SENHA, enc);
  console.log("senha certa: abriu, meses de receita =", m.receita.length, "| leituras =", m.leituras.length);
  try { await decryptJSON(process.env.PAINEL_SENHA + "x", enc); console.log("ERRO: senha errada abriu!"); process.exit(1); }
  catch (e) { console.log("senha errada: recusada (ok)"); }
  // confere que nenhum valor do money.json privado aparece nos arquivos públicos
  const priv = JSON.parse(fs.readFileSync("/workspace/painel-app-private/money.json", "utf8"));
  const segredos = [...priv.receita.map(r => r.s), ...priv.leituras.map(l => l.lead)];
  const pub = fs.readdirSync(path.join(__dirname, ".."), { recursive: true }).filter(f => /\.(json|html|js|md|css|py)$/.test(f) && !f.startsWith(".git") && f !== "money.enc.json");
  let leak = 0; for (const f of pub) { const t = fs.readFileSync(path.join(__dirname, "..", f), "utf8"); for (const v of segredos) if (t.includes(v)) { leak++; console.log("VAZAMENTO em", f); } }
  console.log("arquivos públicos checados:", pub.length, "| com valores de dinheiro:", leak);
})();
