# Programació amb agents IA · Teoria

Vuit temes en **set sessions de 3 h** (de 9 a 12 h). Cada sessió té com a màxim **1 h d'explicació** i menys de **2 h d'activitat**, sempre amb el mateix esquema: el docent explica, fa una activitat guiada o una demostració curta, i els alumnes treballen pel seu compte en la tasca del projecte «Lliuraments», que aplica el que s'ha vist aquell dia. Les tasques estan pensades per **acabar-se a classe**; fora de classe només queden les ampliacions opcionals i la redacció del projecte final.

## Calendari

| Dia | Tema | Què es fa a la sessió | Tasca |
|---|---|---|---|
| dl. 30.11.26 | 01 | Primer contacte amb un agent i preparació del projecte | T1 |
| dj. 3.12.26 | 02 | Muntar l'arnès del projecte | T2 |
| dl. 7.12.26 | 03 | Acabar l'aplicació amb un bucle agèntic | T3 |
| dj. 10.12.26 | 04 | Una eina de terminal amb *function calling* | T4 |
| dl. 14.12.26 | 05 | Connectar el projecte amb GitHub i amb un navegador | T5 |
| dj. 17.12.26 | 06 + 07 | Publicar en un full de càlcul i consultar documents | T6 i T7 |
| dl. 21.12.26 | 08 | Comparar models i servidors | T8 |

El detall de cada sessió (minuts d'explicació, activitat guiada i tasca) és a la taula del principi dels apunts de cada tema.

- Als apunts i a les diapositives, «sessió 01»…«sessió 08» és el **número de tema**. Els temes 06 i 07 es fan el mateix dia.
- Cada tasca té una **ampliació opcional** per a qui vagi més de pressa o vulgui continuar a casa.
- Abans del primer dia: Node.js 24.22 o superior (el demanen els temes 06 i 07) i `git`. Abans del tema 04: Ollama instal·lat i el model local descarregat (vegeu «Models d'aquesta edició»).

## Models d'aquesta edició

Els apunts i les tasques no anomenen cap model concret, perquè canvien d'una edició a l'altra. Els noms que cal escriure en algun fitxer de configuració són només aquests, i s'actualitzen aquí:

| On es fa servir | Nom | Notes |
|---|---|---|
| Servidor del curs, a `opencode.json` i a l'eina `cli/` | `active-model` | És un nom genèric: el model real el decideix el servidor |
| Model local amb Ollama (tema 04, T4 i T8) | `lfm3:1.7b-q4_K_M` | Als apunts surt com a `<MODEL_LOCAL>`. Ocupa 1,1 GB i és la mateixa variant a Windows, Linux i macOS |
| Model dins del navegador, a l'exemple `projectePaint` (tema 04) | `onnx-community/LFM3-1.7B-ONNX` | El mateix model local, convertit per a Transformers.js. El navegador en baixa 1,1 GB la primera vegada. Llicència: LFM Open License v1.0 |

## Temes

| Tema | Continguts | Tasca | Prerequisits |
|---|---|---|---|
| [01 · Agents IA i OpenCode](01%20-%20Agents%20IA%20i%20OpenCode.md) | LLM, context, ReAct, eines · instal·lar i configurar OpenCode, `opencode.json`, claus segures | T1 | — |
| [02 · Harness Engineering](02%20-%20Harness%20Engineering.md) | `AGENTS.md`, agents, skills, commands, eines pròpies (plugins) · compartir amb `.agents/` · comanda pròpia (`/audit`) i equip d'exemple en marxa (`/implement`) · arnès SDD d'una tasca (`/next-task`) | T2 | 01 |
| [03 · ATD i treball autònom](03%20-%20ATD%20i%20treball%20autònom.md) | Descomposició atòmica · `PLAN.md` + `tasks/T*.md` · bucles agèntics (`/run-tasks`) · tasques programades amb `opencode run` | T3 | 02 |
| [04 · Function calling i models locals](04%20-%20Function%20calling%20i%20models%20locals.md) | Crides a funcions pas a pas (CLI d'una pregunta) · Ollama | T4 | 01 |
| [05 · MCPs GitHub, Playwright i MCP propi](05%20-%20MCPs%20GitHub,%20Playwright%20i%20MCP%20propi.md) | MCP de GitHub, Playwright i `computer-use` · MCP propi `task-contract` | T5 | 02, 03 |
| [06 · Serveis de Google per a agents](06%20-%20Serveis%20de%20Google%20per%20a%20agents.md) | Compte de servei i Google Sheets · OAuth i Gmail · comanda `/gmail-important` | T6 | 05 |
| [07 · RAGs i serveis de dades](07%20-%20RAGs%20i%20serveis%20de%20dades.md) | Embeddings, fragments, LanceDB, `mcp-local-rag` | T7 | 06 |
| [08 · Servidors d'inferència](08%20-%20Servidors%20d'inferència.md) | Part 1: VRAM, KV cache, mida de models, quantització, servidors, velocitat en equips petits (TensorFold, Strata) · Part 2: vLLM, llama.cpp, Docker, `docker compose`, proxy | T8 | 02, 03, 04 |
| [Projecte final](Projecte%20final.md) | Recull de les tasques T1–T8 en un PDF, amb una valoració inicial del curs. És el que s'avalua | — | 01–08 |

## Projecte «Lliuraments»

Cada tema acaba amb una **tasca** petita (T1–T8) sobre un mateix projecte, amb l'enunciat a la carpeta [`enunciats/`](../enunciats/): una aplicació web (amb un servidor petit de Node, sense dependències) i una CLI perquè un docent porti el seguiment de les pràctiques lliurades. És una eina per a un sol usuari, sense login.

- **Un sol repositori**, `lliuraments`, creat a la T1. En acabar cada tasca s'hi posa una **etiqueta** de git (`t1`…`t8`), que és el que es lliura (tema 01, apartat 17).
- **La feina que els alumnes fan pel seu compte és sempre la tasca del projecte**, al repositori `lliuraments`. Els altres repositoris (`ia-01-one-shot`, `ia-02-harness-sdd`, `ia-03-sudoku`, `ia-04-function-calling`) són per a les activitats guiades i les demostracions del docent.

| Tasca | Què es fa a classe | Ampliació opcional |
|---|---|---|
| [T1](../enunciats/01%20-%20Tasca%20T1.md) | Repositori, `opencode.json`, `PLAN.md` i dades | — |
| [T2](../enunciats/02%20-%20Tasca%20T2.md) | Arnès SDD muntat de zero i una tasca amb `/next-task` (és la pràctica). L'aplicació queda a mitges | Les altres dues tasques, a mà |
| [T3](../enunciats/03%20-%20Tasca%20T3.md) | Les tasques que falten del pla i el bucle `/run-tasks`, que acaba l'aplicació (és la pràctica) | Tasca programada, `DECISIONS.md` i `HANDOFF.md` |
| [T4](../enunciats/04%20-%20Tasca%20T4.md) | L'eina `cli/` feta pas a pas, amb el proxy (és la pràctica) | El mateix amb Ollama; més funcions i tests |
| [T5](../enunciats/05%20-%20Tasca%20T5.md) | Una issue de principi a fi (creada, implementada i tancada), una captura amb Playwright i l'MCP `task-contract` (és la pràctica) | Més issues, i el `reviewer` amb Playwright i `task-contract` |
| [T6](../enunciats/06%20-%20Tasca%20T6.md) | Resum per alumne a Google Sheets (és la pràctica) | Notes ponderades i Gmail |
| [T7](../enunciats/07%20-%20Tasca%20T7.md) | `docs/normativa.md` amb la font citada (final de la pràctica) | Penalitzacions amb `/next-task` |
| [T8](../enunciats/08%20-%20Tasca%20T8.md) | Comparativa de dos models a `docs/models.md` | KV cache, TensorFold o Strata |

El [projecte final](Projecte%20final.md) és un PDF que recull les tasques i la valoració de l'alumne; l'avaluació es fa a partir d'aquest document.

## Formats de tasques

- **SDD · `PLAN.md` + `tasks/T*.md`** (sessió 02): una tasca per fitxer amb context, límits, criteris d'acceptació i tests; la secció `## Tasks` de `PLAN.md` en porta l'ordre i l'estat. `/next-task` en fa una i la valida. La validació és real: `npm test` (i, a l'ampliació de la T5, Playwright). A la T2 només se'n fa una; les altres queden pendents.
- **Descomposició atòmica i bucle** (sessió 03): com es descompon un projecte en tasques petites i validables, i `/run-tasks`, que repeteix `/next-task` en bucle, amb límits. A la T3 s'escriuen les tasques que falten del pla i el bucle acaba l'aplicació.
- Les issues de GitHub (sessió 05) descriuen els bugs i les funcionalitats. A la T5, la issue del projecte es converteix en una tasca en Markdown, l'agent la implementa amb `/next-task` i es tanca amb un comentari.
- L'MCP `task-contract` (sessió 05) valida l'informe final de cada tasca. Es crea i es prova a la T5; fer que el `reviewer` hi enviï els informes n'és l'ampliació opcional.

## Convencions

- Rols dels agents: coordinador/orchestrator, planificador, programador/editor, revisor, validador/tester.
- L'arnès viu a `.agents/`, amb `.opencode` com a enllaç simbòlic (sessió 02).
- Credencials sempre a `.secrets/` (una per arxiu) i `.secrets/` al `.gitignore`. Excepcions: el token de GitHub, a `~/.secrets/` (sessió 05), i les apps pròpies de la sessió 04, que llegeixen la clau de `settings.env`, també ignorat.
- Diagrames petits en Mermaid dins del Markdown; els més grans a `assets/images/diagrames/*.svg`.
- Captures de pantalla a `assets/images/captures/`, amb el número de sessió com a prefix.
- Arxius de partida a `assets/`: `projecteTeach/` (sessió 02), `projectePaint/` i `projecteForm/` (exemples de *function calling* del tema 04: dibuixar en un canvas amb el bucle al navegador i el model dins de la pàgina o darrere d'un servidor repetidor, i omplir un formulari a partir d'un text amb el bucle al servidor), `todo-app.html` (sessió 05), NOFC i PEC per al RAG (sessió 07), `prompt-sudoku.md` (sessió 03).
