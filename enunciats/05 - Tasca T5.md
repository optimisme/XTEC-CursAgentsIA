# T5 · Projecte «Lliuraments»

> Enunciat de la tasca de la sessió 05, que és també la pràctica de la sessió. La teoria és a [05 - MCPs](../teoria/05%20-%20MCPs.md): els enllaços «veure …» d'aquest enunciat porten a l'apartat corresponent d'aquests apunts.

**Objectiu:** fer el cicle complet d'una issue de GitHub (crear-la, que l'agent la implementi i tancar-la), veure la web amb un navegador real i afegir al projecte un MCP propi, perquè l'agent consulti i apunti lliuraments sense editar les dades a mà.

**Repositori:** `lliuraments`. Tot el que demana la tasca es crea allà.

**Temps:** 55 min a classe, en dos blocs. Primer bloc (passos 1–6, uns 35 min): la issue, de principi a fi. Segon bloc (passos 7–10, uns 20 min): l'MCP propi i el lliurament. Si no et dona temps, el segon bloc es pot acabar a casa: són prompts que no necessiten ajuda.

> **Com fer servir els prompts.** Obre OpenCode a l'arrel del projecte: `cd lliuraments` i `opencode`. Els blocs `text` són prompts: s'enganxen a OpenCode, amb l'agent **`build`**, un cada vegada i en ordre. Els blocs `bash` van al terminal. Fes la comprovació de cada pas abans de passar al següent.

## Punt de partida

| Què has de tenir | D'on surt |
|---|---|
| La web completa, amb `npm test` en verd | T2 i T3 |
| L'arnès a `.agents/`, amb les comandes `/next-task` (T2) i `/run-tasks` (T3), i `AGENTS.md` | T2 i T3 |
| `PLAN.md` amb la secció `## Tasks` i la carpeta `tasks/` | T3 |
| El token de GitHub a `~/.secrets/github_token` | Activitat guiada d'aquesta sessió (veure [Token i instal·lació dels MCPs](../teoria/05%20-%20MCPs.md#2-token-i-installació-dels-mcps)) |
| Els MCP de GitHub i Playwright instal·lats globalment | Activitat guiada d'aquesta sessió (veure [Token i instal·lació dels MCPs](../teoria/05%20-%20MCPs.md#2-token-i-installació-dels-mcps)) |

## Pas 1 · Comprova els MCP i documenta'ls

Al terminal:

```bash
opencode mcp list
```

**Comprova-ho:** `github` i `playwright` surten connectats. Si no, repeteix l'activitat guiada (veure [Token i instal·lació dels MCPs](../teoria/05%20-%20MCPs.md#2-token-i-installació-dels-mcps)).

Els MCP són globals, però l'agent d'aquest projecte ha de saber que els té. Amb OpenCode obert a l'arrel del projecte `lliuraments`, executa aquest prompt:

```text
Afegeix a l'AGENTS.md d'aquest projecte aquesta secció, exactament en anglès i sense tocar la resta del fitxer:
# MCPs
- GitHub MCP: configured globally; the token is read from ~/.secrets/github_token. Never write the token in any file.
- Playwright MCP: available to inspect, debug and interact with websites.
```

**Comprova-ho:** `AGENTS.md` té la secció `# MCPs` i la resta no ha canviat.

## Pas 2 · Una issue amb l'MCP de GitHub

Una issue descriu una funcionalitat nova, amb criteris que es puguin comprovar. Pots fer servir la d'exemple o canviar-la per una idea teva: ha de ser petita.

Amb OpenCode obert a l'arrel del projecte `lliuraments`, executa aquest prompt:

```text
Fes servir l'MCP de GitHub per crear una issue al repositori actual amb aquesta funcionalitat nova: "Filtrar la taula d'alumnes pel nom".
Escriu el títol i la descripció en català, amb una llista de criteris d'acceptació que es puguin comprovar.
No modifiquis el codi ni creïs cap pull request.
```

**Comprova-ho:** la issue surt a la pestanya *Issues* del repositori a GitHub.

## Pas 3 · La issue, convertida en tasca

A l'activitat guiada l'agent ha arreglat la issue directament. Al projecte no: primer la redacta com una tasca atòmica, amb el format de la T3, i després la fa l'arnès.

Amb OpenCode obert a l'arrel del projecte `lliuraments`, executa aquest prompt:

```text
Fes servir l'MCP de GitHub per llegir la issue oberta d'aquest repositori. Redacta-la com una tasca a tasks/TXX-name.md, numerada a continuació de les que ja hi ha a tasks/, amb la mateixa plantilla que les altres tasques de tasks/ (Depends on, Goal, Context, Do not, Acceptance criteria, Tests). Posa el número de la issue a "Context".
La tasca ha de tenir una sola responsabilitat i s'ha de poder validar amb npm test: la lògica va a webs/lliuraments.js com a funció pura, amb el seu test a tests/lliuraments.test.mjs.
Escriu la tasca en anglès, encara que la issue sigui en català.
Afegeix-la a la secció "## Tasks" de PLAN.md amb el número de prioritat següent i l'estat [ready]. No toquis la resta de PLAN.md. No implementis res.
```

**Comprova-ho:** hi ha un fitxer nou a `tasks/` i una línia nova `[ready]` a `PLAN.md`. Llegeix la tasca i corregeix-la a mà si cal.

## Pas 4 · L'agent la implementa

Amb OpenCode obert a l'arrel del projecte `lliuraments`, escriu `/next-task`: és la comanda de la T2, i fa la tasca que acabes de crear.

Quan acabi, **torna a l'agent `build`** amb MAJ + TAB (o obre una sessió nova amb `/new`): la comanda deixa la conversa amb l'agent `orchestrator`.

**Comprova-ho:** la tasca és `[done]` a `PLAN.md`, `npm test` passa i `git log` té un commit `TXX: …`.

## Pas 5 · La web, vista amb Playwright

Playwright obre l'aplicació per HTTP, de manera que ha d'estar engegada. En un altre terminal, des de `lliuraments`, i deixa'l obert:

```bash
npm start
```

Amb OpenCode obert a l'arrel del projecte `lliuraments`, executa aquest prompt:

```text
Fes servir l'MCP de Playwright per obrir http://localhost:3000. Prova la funcionalitat nova de la issue (escriu el nom d'un alumne al filtre), comprova que la taula canvia i desa una captura de pantalla a docs/captures/lliuraments.png.
```

**Comprova-ho:** `docs/captures/lliuraments.png` existeix i mostra la web amb el filtre aplicat. Si Playwright diu que no troba el navegador, demana a l'agent que l'instal·li amb l'eina `browser_install` de l'MCP.

## Pas 6 · Tanca la issue

Amb OpenCode obert a l'arrel del projecte `lliuraments`, executa aquest prompt:

```text
Fes servir l'MCP de GitHub per afegir a la issue un comentari que enllaci el commit que la implementa, i tanca-la.
```

**Comprova-ho:** la issue surt tancada a GitHub, amb el comentari.

## Pas 7 · Un MCP propi: `deliveries`

Les dades del projecte són a `data/lliuraments.json`. Si demanes a l'agent que hi apunti un lliurament, edita el fitxer a mà i es pot equivocar: un alumne que no existeix, una data impossible, un lliurament repetit. Un MCP propi li dona eines que ho comproven abans de desar (veure [Crear un MCP propi: `deliveries`](../teoria/05%20-%20MCPs.md#6-crear-un-mcp-propi-deliveries)). `deliveries` en té tres: `list_pending`, `add_delivery` i `remove_delivery`.

No cal que n'escriguis el codi: el prompt ja diu quines eines té, què ha de comprovar cadascuna i com es prova.

Amb OpenCode obert a l'arrel del projecte `lliuraments`, executa aquest prompt:

```text
Crea un servidor MCP senzill amb Node.js anomenat deliveries a .agents/mcp/deliveries/, amb package.json, server.js, server.test.js i README.md. Serveix perquè un agent consulti, apunti i esborri lliuraments a data/lliuraments.json sense editar el fitxer a mà.
- Mòduls ES ("type": "module"). Les úniques dependències permeses són l'SDK oficial @modelcontextprotocol/sdk i zod. Escriu en anglès el codi, els noms, els comentaris i el README.
- Llegeix primer data/lliuraments.json per veure'n l'estructura: practices (id, title, dueDate), students (id, name, group) i deliveries (studentId, practiceId, date). No en canviïs l'estructura.
- Ha d'exposar tres eines:
  - list_pending, amb un paràmetre opcional group (string): retorna, per a cada alumne (o només els del grup), les pràctiques que no ha lliurat.
  - add_delivery, amb studentId (enter), practiceId (enter) i date (string amb el format AAAA-MM-DD): afegeix el lliurament a deliveries i desa el fitxer.
  - remove_delivery, amb studentId (enter) i practiceId (enter): esborra aquell lliurament de deliveries i desa el fitxer.
- add_delivery ha de retornar un error clar, sense desar res, si l'alumne no existeix, si la pràctica no existeix, si la data no és una data real amb el format AAAA-MM-DD o si aquell alumne ja ha lliurat aquella pràctica. remove_delivery ha de retornar un error si aquell lliurament no existeix. Tots els errors han de dir què falla.
- Desa el fitxer com a JSON amb sagnat de 2 espais.
- Calcula la ruta de data/lliuraments.json a partir de la carpeta de server.js (import.meta.url), no del directori actual: OpenCode arrenca l'MCP des d'una altra carpeta.
- Separa la lògica (pendents i validació) en funcions exportades que rebin les dades com a paràmetre, i prova-les a server.test.js amb node:test i node:assert, amb dades d'exemple dins del test: no han de llegir ni modificar data/lliuraments.json. Afegeix al package.json de l'MCP l'script "test": "node --test".
- Executa npm --prefix .agents/mcp/deliveries install i npm --prefix .agents/mcp/deliveries test.
- Registra'l a l'opencode.json d'aquest projecte com a MCP local amb l'ordre ["node", ".agents/mcp/deliveries/server.js"], sense tocar la resta de la configuració.
Crea només els fitxers de l'MCP; no modifiquis la web, el servidor, les dades ni el package.json de l'arrel.
```

**Comprova-ho:** `npm --prefix .agents/mcp/deliveries test` passa. Escriu `/reload` a OpenCode i comprova amb `opencode mcp list` que `deliveries` surt connectat.

## Pas 8 · Prova `deliveries`

Ara l'agent treballa amb les dades sense obrir el fitxer: consulta, apunta, prova un error i ho desfà.

Amb OpenCode obert a l'arrel del projecte `lliuraments`, executa aquest prompt:

```text
Fes servir l'MCP deliveries, sense obrir ni editar data/lliuraments.json:
1. Amb list_pending, digues-me quines pràctiques té pendents cada alumne.
2. Tria un alumne amb una pràctica pendent i apunta-li el lliurament amb add_delivery, amb la data d'avui.
3. Torna a cridar list_pending i comprova que aquella pràctica ja no hi surt.
4. Intenta apuntar un lliurament amb la data "2026-13-45" i explica quin error retorna.
5. Esborra amb remove_delivery el lliurament de prova del pas 2, perquè les dades quedin com abans.
```

**Comprova-ho:** l'agent ha cridat les tres eines, l'error de la data diu què falla i `npm test` continua passant. Si `git diff` mostra canvis a `data/lliuraments.json`, són només de format (el sagnat): les dades són les mateixes.

## Pas 9 · Actualitza `AGENTS.md`

Cada tasca que afegeix una peça al projecte l'ha de deixar documentada, perquè `AGENTS.md` és sempre al context dels agents.

Amb OpenCode obert a l'arrel del projecte `lliuraments`, executa aquest prompt:

```text
Revisa AGENTS.md comparant-lo amb l'estat actual del projecte (carpetes, arnès de .agents/, opencode.json i package.json, inclosos els arxius nous que encara no són a git) i actualitza'l perquè reflecteixi el que hem afegit en aquesta tasca. Canvia només el que ja no sigui cert o hi falti; no reescriguis la resta. Escriu-lo en anglès.
```

**Comprova-ho:** a la secció `# MCPs` hi ha `github`, `playwright` i `deliveries`, i la resta d'`AGENTS.md` no ha canviat.

## Pas 10 · Commit, etiqueta i push

Amb OpenCode obert a l'arrel del projecte `lliuraments`, executa aquest prompt:

```text
Fes un commit de tots els canvis, crea l'etiqueta t5 i fes push de la branca main i de les etiquetes.
```

**Lliurable:** enllaç a l'etiqueta `t5` de `lliuraments`, amb la issue creada, implementada i tancada a GitHub, la seva tasca a `tasks/`, la captura de Playwright a `docs/captures/`, l'MCP `deliveries` a `.agents/mcp/` i `AGENTS.md` actualitzat.

## Ampliació (opcional)

- **Dues issues més, amb el bucle.** Crea dues issues més (per exemple, «Ordenar la taula per nombre de pràctiques pendents» i «Exportar la taula a CSV»), converteix-les en tasques i fes-les amb `/run-tasks 2`.
- **El `reviewer` valida amb Playwright.** Fes que, a més de les proves, validi la web en un navegador. No pot engegar el servidor: l'engegues tu amb `npm start` abans d'executar la comanda.

  Amb OpenCode obert a l'arrel del projecte `lliuraments`, executa aquest prompt:

  ```text
  Actualitza .agents/agents/reviewer.md: a partir d'ara també valida la web amb l'MCP de Playwright a http://localhost:3000 (el servidor l'engego jo amb npm start). A permissions, afegeix una regla allow per a les accions playwright_*, després de la regla que ho denega tot. Escriu en anglès el que afegeixis al fitxer de l'agent.
  ```

  Escriu `/reload` a OpenCode perquè carregui l'agent actualitzat i crea una issue més, converteix-la en tasca i executa `/next-task`.
- **Una eina més a `deliveries`.** Demana a l'agent que hi afegeixi una eina `list_late`, que retorni els lliuraments fets després de la data límit de la pràctica, amb la seva prova. Després, `/reload` i pregunta-li quins alumnes han lliurat tard.
