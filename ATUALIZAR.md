# Como atualizar o Painel Labs (passo a passo curto)

O painel é um site estático (PWA) publicado no GitHub Pages:
**https://sakigake-bot.github.io/painel-labs/**
Repositório público: **sakigake-bot/painel-labs**, branch `main`, pasta raiz. Push pelo `gh` já logado na caixa (HTTPS).

Os números ficam em dois arquivos:

- **data.json** (público): tudo menos dinheiro. Tem o carimbo "atualizadoEm".
- **money.enc.json** (trancado com senha): receita e saldo da The Orchard. Nunca edite este arquivo à mão.
  Os valores em claro ficam em **/workspace/painel-app-private/money.json**, FORA da pasta publicada.

## 1. Atualizar os números públicos
1. Edite `/workspace/painel-app/data.json`. Troque só os valores; mantenha a estrutura.
   - Séries: `salmos.serie`, `orchard.meses`, `orchard.semanas`, `orchard.diarios28`, `orchard.spotifyDiario`, `ig.serie` (adicione o ponto novo no fim).
   - Cards do topo: lista `topo`. Textos explicativos em português simples, como já estão.
   - Troque `atualizadoEm` para a data e hora de agora, no formato "DD/MM/AAAA, HH:MM (Recife, UTC-3)".
   - Escreva sempre DISCOPRAISE, tudo junto e em caixa alta.
2. Confira que o JSON é válido: `python3 -m json.tool data.json > /dev/null && echo ok`

## 2. Atualizar o dinheiro (só quando houver número novo, por exemplo mês novo na The Orchard)
1. Edite `/workspace/painel-app-private/money.json` (campos `receita`, `leituras`, `atualizadoEm`).
2. Tranque de novo (a senha vem da variável de ambiente PAINEL_SENHA; não escreva nem imprima a senha):
   `cd /workspace/painel-app && python3 scripts/encrypt_money.py`
3. Teste: `node scripts/test_money.js` (deve dizer "senha certa: abriu", "senha errada: recusada" e 0 vazamentos).

## 3. Publicar
```
cd /workspace/painel-app
git pull --ff-only
git add -A && git commit -m "Atualiza números de AAAA-MM-DD" && git push origin main
```
O GitHub Pages republica sozinho em cerca de 1 minuto. Para conferir:
`curl -s -o /dev/null -w "%{http_code}\n" https://sakigake-bot.github.io/painel-labs/data.json` O celular pega os números novos na próxima vez que o app abrir (ou no botão ↻ do topo).

## Regras
- Se mudar algum arquivo do app (HTML, CSS, JS, ícones), troque também `VERSAO` no começo de `sw.js` (ex.: painel-v2). Só trocar data.json ou money.enc.json NÃO precisa.
- Nunca copie o money.json para dentro de /workspace/painel-app: o repositório é PÚBLICO (necessário para o Pages grátis). Antes do push, rode `node scripts/test_money.js`.
- Se a senha mudar: rode o passo 2 com a senha nova. Quem já abriu o app precisa digitar a senha nova.
- Números sem coleta continuam escritos como "sem coleta"; não invente valor.

## Instalar no celular (Clayton)
iPhone: abrir o endereço no Safari, tocar em Compartilhar, depois "Adicionar à Tela de Início". Mac: Safari, menu Arquivo, "Adicionar ao Dock"; ou Chrome, ícone de instalar na barra de endereço.
