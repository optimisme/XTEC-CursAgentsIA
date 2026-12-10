# T4 · Projecte «Lliuraments»

> Enunciat de la tasca de la sessió 04, que és també la pràctica de la sessió. La teoria és a [04 - Function calling i models locals](../teoria/04%20-%20Function%20calling%20i%20models%20locals.md): els enllaços «veure …» d'aquest enunciat porten a l'apartat corresponent d'aquests apunts.

**Objectiu:** construir, pas a pas, una eina de línia de comandes que respon preguntes sobre les dades del projecte amb *function calling*. Qui vulgui, la fa funcionar també amb un model local (pas 9, opcional).

**Repositori:** `lliuraments`. L'eina es crea a la carpeta `cli/`.

**Temps:** 1 h 25 min a classe, en dos blocs. Primer bloc (passos 1–5, uns 40 min): l'eina sense model. Segon bloc (passos 6–11, uns 45 min): el bucle amb el model i el lliurament. El pas 9, amb Ollama, és opcional.

Aquesta tasca es fa amb l'agent **`build`**, directament, sense `/next-task`: l'eina és un programa a part i no passa per l'arnès de la T2. Després de cada pas, **llegeix el codi generat**: és curt i és el que s'ha explicat a classe.

> **Com fer servir els prompts.** Obre OpenCode a l'arrel del projecte: `cd lliuraments` i `opencode`. Els blocs `text` són prompts: s'enganxen a OpenCode, amb l'agent **`build`**, un cada vegada i en ordre. Els blocs `bash` i `powershell` van al terminal. Fes la comprovació de cada pas abans de passar al següent.

## Què construiràs

La mateixa eina que s'ha ensenyat a la demostració, ara a `cli/` i amb les dades del teu projecte. Aquest és el recorregut d'una pregunta quan l'eina està acabada:

```mermaid
sequenceDiagram
  participant U as Terminal
  participant A as El bucle<br/>cli/src/app.js
  participant T as cli/src/tools.js
  participant M as Model<br/>cli/src/llm.js
  U->>A: 1 · npm start -- "la pregunta"
  loop mentre el model respongui amb tool_calls
    A->>M: 2 · callModel: messages + tools
    M-->>A: 3 · tool_calls
    A->>T: TOOLS[name](args)
    T-->>A: resultat o { error }
    A->>A: 4 · afegeix el missatge tool
  end
  M-->>A: 5 · resposta final, amb text
  A-->>U: 6 · mostra la resposta
```

| Pas | On | Què passa |
|---|---|---|
| 1 | Terminal → `cli/src/app.js` | `npm start -- "la pregunta"`: la pregunta es llegeix de `process.argv` i s'afegeix a `messages` |
| 2 | `cli/src/app.js` i `cli/src/llm.js` | El bucle crida `callModel`, que envia al model els `messages` i les `tools` |
| 3 | Model → `cli/src/tools.js` | El model respon amb `tool_calls`. El bucle busca cada nom a `TOOLS` i executa la funció, que valida els arguments |
| 4 | `cli/src/app.js` | Cada resultat s'afegeix com a missatge `tool` i es torna al pas 2 |
| 5 | `cli/src/app.js` | La primera resposta amb text i sense `tool_calls` és la final |
| 6 | Terminal | Es mostra la resposta i el programa acaba |

Les funcions i les seves definicions es creen als passos 2 i 3, `callModel` al pas 5 i el bucle als passos 7 i 8.

## Punt de partida

| Què has de tenir | D'on surt |
|---|---|
| `data/lliuraments.json`, amb `practices`, `students` i `deliveries` | T1 |
| El `.gitignore` amb la regla `*.env` | T1 |
| La teva clau del servidor IETI | Sessió 01 |
| Només per al pas 9, que és opcional: Ollama instal·lat i el model local d'aquesta edició descarregat (el nom és al [README](../teoria/README.md), apartat «Models d'aquesta edició») | Abans de classe (veure [No cal un servidor remot](../teoria/04%20-%20Function%20calling%20i%20models%20locals.md#9-no-cal-un-servidor-remot)) |

## Pas 1 · El projecte

Amb OpenCode obert a l'arrel del projecte `lliuraments`, executa aquest prompt:

```text
Crea un projecte mínim de línia de comandes amb Node.js a la carpeta cli/ d'aquest repositori.
- Node.js 20 o superior, mòduls ES, sense dependències i sense servidor web.
- És un programa a part de la web: no toquis webs/, tests/, .agents/ ni el package.json de l'arrel, i no creïs tests.
- Escriu en anglès el codi, els noms de funcions, variables i fitxers, els comentaris i els logs.
Crea només aquests fitxers:
- cli/package.json:
{ "name": "lliuraments-cli", "version": "1.0.0", "description": "Function calling CLI for the Lliuraments data",
  "main": "src/app.js", "type": "module", "scripts": { "start": "node ./src/app.js" } }
- cli/settings.env amb exactament aquestes línies:
OPENAI_BASE_URL="https://agents.ieti.site/v1/chat/completions"
OPENAI_API_KEY=""
OPENAI_MODEL="active-model"
TEMPERATURE=0
MAX_TOKENS=2500
- cli/settings.env.example amb les mateixes variables i els mateixos valors (OPENAI_API_KEY es queda buida).
- cli/src/app.js: defineix loadEnvSettings(), la crida i mostra "Lliuraments CLI".
  loadEnvSettings() llegeix cli/settings.env (calcula la ruta a partir de import.meta.url, no del directori actual), ignora les línies buides i les que comencen per #, treu les cometes dels valors i desa cada VARIABLE=valor a process.env.
- cli/README.md: com s'executa (cd cli, npm start).
Encara no creïs src/llm.js ni src/tools.js: els creen els passos següents.
Comprova que el .gitignore ignora cli/settings.env (la regla *.env ja ho fa) però no cli/settings.env.example.
```

**Comprova-ho** al terminal, des de `lliuraments`:

```bash
cd cli
npm start
```

Ha de mostrar `Lliuraments CLI`. Comprova també que `git check-ignore -v cli/settings.env` mostra la regla `*.env`.

## Pas 2 · Les funcions locals

Són les accions que el model podrà demanar (veure [Com es descriu una funció al model](../teoria/04%20-%20Function%20calling%20i%20models%20locals.md#5-com-es-descriu-una-funció-al-model)). Encara no hi ha cap model.

Amb OpenCode obert a l'arrel del projecte `lliuraments`, executa aquest prompt:

```text
Crea cli/src/tools.js amb aquestes funcions locals. Cadascuna rep un sol objecte amb els arguments i retorna un objecte que es pugui convertir a JSON. No llancen mai excepcions: si hi ha un error, retornen { error: "message" }.
Llegeixen data/lliuraments.json de l'arrel del repositori amb readFileSync. Calcula la ruta a partir de import.meta.url, no del directori actual, i llegeix el fitxer a cada crida. No hi escriuen mai. El fitxer té tres llistes: practices (id, title, dueDate), students (id, name, group) i deliveries (studentId, practiceId, date).
- get_student_by_name({ name }): busca l'alumne pel nom, sense distingir majúscules, minúscules ni accents ("julia" troba "Júlia"), i acceptant només el nom de pila. Retorna l'alumne o { error: "student not found" }.
- get_student_summary({ studentId }): retorna { studentId, delivered, late, pending }: quantes pràctiques ha lliurat dins del termini, quantes tard (date posterior a dueDate) i quantes no ha lliurat.
- get_pending_practices({ studentId }): retorna { studentId, practices } amb les pràctiques que l'alumne encara no ha lliurat (id, title, dueDate).
Valida els arguments a cada funció: studentId ha de ser l'id enter d'un alumne que existeixi i name ha de ser un string no buit. Si alguna cosa no és vàlida, retorna { error: "..." }.
Exporta totes les funcions i també TOOLS: un objecte que associa el nom de cada funció amb la seva funció.
Actualitza cli/src/app.js (mantén loadEnvSettings) perquè cridi aquestes funcions directament, sense cap model, i mostri cada resultat: get_student_by_name amb el nom del primer alumne del fitxer, get_student_summary i get_pending_practices amb el seu id, i get_student_summary({ studentId: 999 }) per veure un error.
Escriu en anglès el codi, els noms de funcions, variables i fitxers, els comentaris i els logs.
```

**Comprova-ho** des de `lliuraments/cli`: `npm start` mostra el resultat de cada funció i un `{ error: … }` per a l'alumne 999. Compara els números d'un alumne amb `data/lliuraments.json`.

## Pas 3 · Les definicions de les eines

El model no veu el codi: només llegeix aquesta descripció (veure [Com es descriu una funció al model](../teoria/04%20-%20Function%20calling%20i%20models%20locals.md#5-com-es-descriu-una-funció-al-model)).

Amb OpenCode obert a l'arrel del projecte `lliuraments`, executa aquest prompt:

```text
A cli/src/tools.js, afegeix i exporta TOOL_DEFINITIONS: un array amb una entrada per funció, amb aquest format:
{ type: "function", function: { name, description, parameters: { type: "object", additionalProperties: false, properties: { ... }, required: [ ... ] } } }
Paràmetres:
- get_student_by_name: name (string). Obligatori: name.
- get_student_summary: studentId (integer). Obligatori: studentId.
- get_pending_practices: studentId (integer). Obligatori: studentId.
Escriu les description en anglès i clares: han de dir quan s'ha de fer servir cada funció i que studentId s'obté amb get_student_by_name.
No canviïs les funcions locals ni cli/src/app.js.
```

**Comprova-ho:** obre `cli/src/tools.js` i mira que cada funció té la seva descripció.

## Pas 4 · El missatge `system`

Amb OpenCode obert a l'arrel del projecte `lliuraments`, executa aquest prompt:

```text
A cli/src/app.js, mantén el codi que hi ha i afegeix una constant SYSTEM_MESSAGE = { role: "system", content: "..." } amb exactament aquest contingut, en anglès:
"You are an assistant for a teacher using a command-line tool about assignment deliveries. The user may write in Catalan, Spanish, or English. Always answer in the same language as the user. You cannot access the data directly. You can only request the available functions. Use function calling when you need information about students, their deliveries or their pending assignments. Never invent data."
Afegeix també:
const messages = [ SYSTEM_MESSAGE, { role: "user", content: "Quantes pràctiques té pendents <NOM>?" } ];
Canvia <NOM> pel nom de pila del primer alumne de data/lliuraments.json: mira el fitxer ara i escriu el nom directament al text.
Mostra messages amb JSON.stringify(messages, null, 2). Encara no cridis cap model.
```

**Comprova-ho:** `npm start` mostra l'array `messages` amb el missatge `system` i el de l'usuari, que pregunta per un alumne del teu fitxer de dades.

## Pas 5 · La crida al model

Amb OpenCode obert a l'arrel del projecte `lliuraments`, executa aquest prompt:

```text
Crea cli/src/llm.js, que exporti una funció async callModel(messages).
- Llegeix OPENAI_BASE_URL, OPENAI_API_KEY, OPENAI_MODEL, TEMPERATURE i MAX_TOKENS de process.env dins de callModel, no al principi del fitxer (app.js carrega settings.env després dels imports).
- Si falta OPENAI_BASE_URL o OPENAI_MODEL, llança un error clar.
- OPENAI_BASE_URL ja és la URL completa (acaba en /v1/chat/completions): envia-hi la petició POST i no hi afegeixis cap ruta.
- Capçaleres: Content-Type: application/json. Afegeix Authorization: Bearer <clau> només si OPENAI_API_KEY no és buida.
- Body: { model: OPENAI_MODEL, messages, tools: TOOL_DEFINITIONS, tool_choice: "auto", temperature: Number(TEMPERATURE), max_tokens: Number(MAX_TOKENS) }. Importa TOOL_DEFINITIONS de ./tools.js.
- Fes servir el fetch integrat de Node. Si la resposta no és ok, llança un error amb l'estat i el text de la resposta.
- Mostra "REQUEST SENT TO MODEL" amb el body i "MODEL RESPONSE" amb el missatge retornat, tots dos amb JSON.stringify(..., null, 2).
- Mostra també "FINISH REASON" amb data.choices[0].finish_reason.
- Retorna data.choices[0].message.
Encara no canviïs cli/src/app.js.
Escriu en anglès el codi, els noms de funcions, variables i fitxers, els comentaris i els logs.
```

**Comprova-ho:** existeix `cli/src/llm.js`. Encara no es fa servir: el pas 7 la crida per primera vegada.

## Pas 6 · La teva clau a `settings.env` (tu, a l'editor)

Fins ara no s'ha cridat cap model. A partir del pas 7, sí, i l'eina necessita la teva clau del servidor IETI (`ieti_sk_…`), la mateixa de la sessió 01. Mostra-la al terminal:

```bash
cat ~/.config/ieti-agents/agents_server_key
```

```powershell
Get-Content "$HOME\.config\ieti-agents\agents_server_key"
```

Si no hi és, la trobaràs a <https://agents.ieti.site>. Obre `cli/settings.env` amb l'editor i enganxa-la entre les cometes de `OPENAI_API_KEY`.

- **Fes-ho tu, a l'editor.** No enganxis la clau al xat d'OpenCode.
- **Només a `settings.env`.** A `settings.env.example` la línia es queda com `OPENAI_API_KEY=""`.
- **Comprova que no es pujarà:** `git check-ignore -v cli/settings.env` ha de mostrar la regla `*.env`.

## Pas 7 · Detectar i executar les crides

Amb OpenCode obert a l'arrel del projecte `lliuraments`, executa aquest prompt:

```text
Actualitza cli/src/app.js:
- Esborra les crides directes temporals del pas 2 i la sortida de messages del pas 4. Mantén loadEnvSettings, SYSTEM_MESSAGE i messages.
- Crida callModel(messages) una sola vegada, amb top-level await.
- Si el missatge retornat té tool_calls, per a cada crida: mostra TOOL CALL DETECTED amb el nom i els arguments; converteix function.arguments amb JSON.parse (si falla, el resultat és { error: "invalid JSON arguments" }); executa TOOLS[name](args) (si el nom no és a TOOLS, el resultat és { error: "unknown function" }); mostra FUNCTION EXECUTED amb el resultat.
- Encara no tornis els resultats al model.
- Si no hi ha tool_calls, mostra message.content.
Escriu en anglès el codi, els noms de funcions, variables i fitxers, els comentaris i els logs.
```

**Comprova-ho:** `npm start` mostra `REQUEST SENT TO MODEL`, `MODEL RESPONSE` i `TOOL CALL DETECTED` amb `get_student_by_name`, i després el resultat de la funció.

## Pas 8 · Tancar el bucle

Amb OpenCode obert a l'arrel del projecte `lliuraments`, executa aquest prompt:

```text
Actualitza cli/src/app.js per completar el bucle de function calling:
1. Agafa el missatge de l'usuari de la línia de comandes: process.argv.slice(2).join(" "). Si és buit, mostra com s'utilitza el programa (npm start -- "question") i surt. Fes-lo servir en lloc de la pregunta fixa de messages.
2. Crida callModel(messages).
3. Si la resposta té tool_calls: afegeix a messages el missatge assistant una sola vegada, tal com ha arribat. Executa cada crida com al pas 7 i, per a cadascuna, afegeix { role: "tool", tool_call_id: <id d'aquesta crida>, content: JSON.stringify(result) }. Després torna al punt 2.
4. La primera resposta sense tool_calls és la resposta final: mostra-la i acaba.
   Excepció: si tampoc té text (content buit o null), no és una resposta final. Mostra l'error "EMPTY MODEL RESPONSE: no text and no tool calls. If FINISH REASON is length, raise MAX_TOKENS." i acaba.
Permet com a màxim 5 crides al model; si s'arriba al límit, mostra un error i acaba.
Mostra aquests logs: USER MESSAGE, REQUEST SENT TO MODEL, MODEL RESPONSE, FINISH REASON, TOOL CALL DETECTED, FUNCTION EXECUTED, TOOL RESULT SENT BACK TO MODEL, FINAL MODEL RESPONSE.
Fes el codi senzill: un sol bucle a app.js i cap fitxer nou.
Actualitza cli/README.md perquè expliqui com es fa una pregunta: npm start -- "question".
Escriu en anglès el codi, els noms de funcions, variables i fitxers, els comentaris i els logs.
```

**Comprova-ho** des de `lliuraments/cli`, amb noms d'alumnes del teu `data/lliuraments.json` i una pregunta per execució:

```bash
npm start -- "Quantes pràctiques té pendents la Júlia?"
```

```bash
npm start -- "Quines pràctiques els falten a la Júlia i al Marc?"
```

Als logs, la primera pregunta fa dues voltes (`get_student_by_name` i després una altra funció). La segona porta dues crides a cada resposta, una per alumne. Compara les respostes amb el fitxer de dades.

## Pas 9 (opcional) · El mateix, amb un model local

Aquest pas no és obligatori per lliurar la tasca: si no tens Ollama, desa l'exemple que es demana al final del pas i passa al pas 10.

No cal canviar cap línia de codi: el format de la petició és el mateix (veure [No cal un servidor remot](../teoria/04%20-%20Function%20calling%20i%20models%20locals.md#9-no-cal-un-servidor-remot)). Edita `cli/settings.env`: comenta les línies del proxy i activa les d'Ollama, sense clau.

```ini
# Proxy del curs
# OPENAI_BASE_URL="https://agents.ieti.site/v1/chat/completions"
# OPENAI_MODEL="active-model"
# OPENAI_API_KEY="<la teva clau>"

# Ollama local
OPENAI_BASE_URL="http://127.0.0.1:11434/v1/chat/completions"
OPENAI_MODEL="<MODEL_LOCAL>"
OPENAI_API_KEY=""
```

Canvia `<MODEL_LOCAL>` pel nom del model local que vas descarregar. Torna a fer les dues preguntes i compara els logs. Un model petit pot trigar més, equivocar-se d'arguments, fer una volta de més o tornar una resposta buida: per això es validen els arguments, es limita el nombre de voltes i s'avisa quan la resposta arriba buida.

**Tant si has fet aquest pas com si no:** desa a `docs/cli-exemple.md` una de les preguntes, la resposta del model i les crides a funcions que surten als logs. Si has provat el model local, afegeix-hi la seva resposta i què has observat de diferent.

## Pas 10 · Actualitza `AGENTS.md`

Cada tasca que afegeix una peça al projecte l'ha de deixar documentada, perquè `AGENTS.md` és sempre al context dels agents.

Amb OpenCode obert a l'arrel del projecte `lliuraments`, executa aquest prompt:

```text
Revisa AGENTS.md comparant-lo amb l'estat actual del projecte (carpetes, arnès de .agents/, opencode.json i package.json, inclosos els arxius nous que encara no són a git) i actualitza'l perquè reflecteixi el que hem afegit en aquesta tasca. Canvia només el que ja no sigui cert o hi falti; no reescriguis la resta. Escriu-lo en anglès.
```

**Comprova-ho:** `AGENTS.md` diu que existeix la carpeta `cli/`, què fa l'eina, com s'executa i que no passa pel flux de `/next-task`.

## Pas 11 · Commit, etiqueta i push

Amb OpenCode obert a l'arrel del projecte `lliuraments`, executa aquest prompt:

```text
Fes un commit de tots els canvis, crea l'etiqueta t4 i fes push de la branca main i de les etiquetes.
```

Abans de confirmar el push, comprova amb `git status` que `cli/settings.env` no hi surt.

**Lliurable:** enllaç a l'etiqueta `t4` de `lliuraments`, amb `cli/` funcionant, `docs/cli-exemple.md` amb l'exemple (i la comparació amb el model local, si has fet el pas 9) i `AGENTS.md` actualitzat.

**Ampliació (opcional):** afegeix-hi `get_practices()` i `get_pending_students({ practiceId })`, amb les seves definicions, i un test per funció.
