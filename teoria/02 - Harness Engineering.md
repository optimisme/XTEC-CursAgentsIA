# 02 · Harness Engineering

> **Objectius de la sessió**
> - Entendre les peces d'un arnès: `AGENTS.md`, agents, skills, commands, eines pròpies i MCP.
> - Crear una comanda pròpia (`/audit`), veure un equip d'agents en marxa (`/implement`) i compartir l'arnès amb `.agents/`.
> - Construir un arnès SDD mínim que implementa i valida una tasca cada cop (`/next-task`).

| Bloc | Temps |
|---|---|
| Explicació · les peces de l'arnès (veure de [Què és l'arnès](#1-què-és-larnès) a [Compartir l'arnès amb altres programes](#9-compartir-larnès-amb-altres-programes-agents)) | 45 min |
| Explicació · l'arnès d'exemple en marxa, guiat (veure [L'arnès d'exemple en marxa](#10-larnès-dexemple-en-marxa)) | 15 min |
| Activitat · T2, primer bloc: muntar l'arnès a `lliuraments`, passos 1–7 (veure [Tasca T2: arnès SDD a «Lliuraments»](#11-tasca-t2-arnès-sdd-a-lliuraments)) | 80 min |
| Activitat · T2, segon bloc: tasques i un `/next-task`, passos 8–10 (veure [Tasca T2: arnès SDD a «Lliuraments»](#11-tasca-t2-arnès-sdd-a-lliuraments)) | 35 min |
| **Total a classe** | **2 h 55 min** (1 h d'explicació i 1 h 55 min d'activitat) |
| Fora de classe | Res. Opcional: la T02 i la T03 |

## 1. Què és l'arnès

Un arnès és el conjunt de peces que envolten un agent perquè pugui treballar de manera **controlada, segura i verificable**. És tota la informació que no volem repetir a cada conversa.

![Arquitectura de l'arnès](assets/images/diagrames/arquitectura-arnes.svg)

L'arnès s'encarrega de:

- Definir un flux o manera de treballar.
- Capturar les respostes de tipus *tool* del model.
- Decidir si estan ben formatades i si són coherents amb les eines del sistema.
- Decidir si hi ha permisos per executar l'acció.
- Executar l'ordre i afegir el resultat al context.

> **Important:** amb un arnès ben definit podem canviar de model fàcilment.

Exemple: sense arnès, a cada petició cal explicar «planifica abans de modificar, comprova els canvis, executa els tests». Amb arnès, aquestes normes ja hi són:

```mermaid
flowchart LR
  U["Usuari: Modifica X perquè…"] --> A[Agent]
  H["Arnès<br/>· projecte web amb estructura…<br/>· planifica abans de modificar<br/>· comprova les modificacions<br/>· executa els tests"] -.-> A
  A --> P[Llegir informació] --> PL[Planificar] --> B[Buscar al codi] --> M[Modificar] --> C[Comprovar] --> T[Testejar] --> R["Resposta: Modificat X…"]
```

### La paradoxa de l'arnès

> Com més senzill és l'arnès (menys explicacions, menys eines), millor funciona l'agent.
> Com més curt és el context, millor funciona la IA.

L'objectiu no és escriure molt, sinó escriure **el mínim necessari i ben organitzat**.

---

## 2. Estructura de carpetes

```text
AGENTS.md              instruccions generals del projecte
opencode.json          configuració d'OpenCode (models, MCPs)
.opencode → .agents    enllaç simbòlic
.agents/
├── agents/            agents i subagents especialitzats
├── skills/            habilitats reutilitzables
├── commands/          ordres personalitzades (/nom)
├── plugins/           on viuen les tools pròpies (TypeScript/JavaScript)
└── mcp/               servidors estàndard, MCP (sessió 05)
```

OpenCode busca les peces a `.opencode/`; altres programes (Claude Code, Codex…) fan servir `.agents/` o `.claude/`, però els conceptes són els mateixos. **Al curs, l'arnès viu a `.agents/`** i `.opencode` és un enllaç simbòlic a aquesta carpeta: OpenCode el troba igual i els altres programes també. A l'apartat [Compartir l'arnès amb altres programes](#9-compartir-larnès-amb-altres-programes-agents) veurem com es crea l'enllaç i què es pot compartir entre programes.

L'enllaç es crea un sol cop, des de l'arrel del projecte (els detalls i les ordres de Windows són a l'apartat [Compartir l'arnès amb altres programes](#9-compartir-larnès-amb-altres-programes-agents)):

```bash
ln -s .agents .opencode      # OpenCode busca agents i commands a .opencode/
```

Agents, skills i commands són arxius Markdown amb una **capçalera YAML** (*frontmatter*) que com a mínim inclou una `description`. Les eines pròpies, en canvi, es defineixen dins d'un **plugin**: un programa en TypeScript o JavaScript que OpenCode carrega des de `.agents/plugins/`.

## 3. `AGENTS.md`

Fitxer a l'arrel del projecte amb les normes generals. **Funció principal: evitar que el model improvisi.**

En un projecte de programació acostuma a tenir aquestes parts:

```text
AGENTS.md
├── Project      què és i com s'organitza
├── Commands     instal·lar, executar i provar
├── Code style   noms, format i idioma
├── Testing      què ha de passar abans d'acabar
├── Boundaries   què no es pot tocar ni instal·lar
└── Workflow     commits, branques i revisió
```

Per què serveix:

- **Sempre és al context.** Tots els agents el llegeixen a cada conversa.
- **Hi va el que el model no pot deduir** llegint el codi: les ordres, les normes i els límits del projecte.
- **Evita que improvisi:** el mateix estil i les mateixes proves cada vegada.
- **Ha de ser curt i concret,** perquè cada línia gasta context a totes les converses. El que és llarg i només cal de tant en tant va a una skill (veure [Skills](#5-skills-agentsskills)).
- **És el format comú.** El llegeixen OpenCode, Codex i les versions actuals de Claude Code, sense fer res. Compte: si al projecte hi ha també un `CLAUDE.md`, Claude Code llegeix només aquell.

Exemples de normes útils:

| Norma | Exemple |
|---|---|
| Edició segura | Evita canvis grans i revisa cada fitxer modificat |
| Estil | Mantén el mateix estil de noms, carpetes i format |
| Dependències | No afegeixis llibreries externes sense permís |
| Verificació | Executa les proves abans de donar una tasca per acabada |
| Resposta | Explica només els canvis importants i els fitxers tocats |

### `ARCHITECTURE.md` amb Mermaid

Els `.md` accepten diagrames **Mermaid**, ideals per documentar les dependències del projecte:

```text
Genera o actualitza l'arxiu ARCHITECTURE.md. Assegura't que hi ha un diagrama Mermaid amb les relacions entre els objectes del projecte.
```

Afegeix a `AGENTS.md` que cal actualitzar `ARCHITECTURE.md` a cada canvi d'arquitectura.

## 4. Agents (`.agents/agents/`)

Cada arxiu de `.agents/agents/` és un agent i descriu un **rol**: `.agents/agents/code_reviewer.md` és l'agent `code_reviewer`. El nom de l'arxiu és el nom de l'agent.

Un agent **primari** és el que parla amb l'usuari (com `build` o `plan`). Un **subagent** no es tria amb MAJ + TAB: el crida un altre agent quan li cal aquell rol, com en un equip: un programa, un altre revisa, un altre comprova la seguretat.

Dins de cada arxiu hi ha dues parts:

- La **capçalera YAML**, entre dos `---`: `description`, `mode` i `permissions`.
- El **cos** en Markdown: les instruccions del rol (què ha de fer, què no pot fer i en quin format ha de respondre).

```text
.agents/agents/
├── coordinator.md        primari: planifica i delega
├── implementer.md        subagent: fa el canvi
├── code_reviewer.md      subagent: revisa sense editar
├── project_explorer.md   subagent: troba on és cada cosa
└── web_researcher.md     subagent: busca a la web
```

Un agent pot definir:

| Element | Exemple |
|---|---|
| Funció concreta | Revisar sempre el codi abans d'acabar |
| Instruccions pròpies | Fer servir l'eina de verificació |
| Permisos | Executar l'eina però no modificar codi |
| Criteris de revisió | L'eina ha de tornar `{ "result": "OK" }` |
| Format de resposta | Informe estructurat en JSON |

Els **subagents** només reben la informació que necessiten. Així no embruten el context principal i gasten menys tokens.

### Per què subagents: cada un, només el context que necessita

Cada subagent comença amb un **context nou i curt**: les seves instruccions, `AGENTS.md` i el que li envia qui el crida. No veu la conversa, ni els arxius que han llegit els altres agents, ni els intents fallits.

| | Agent sol | Amb subagents |
|---|---|---|
| Què té al context | Tota la conversa: peticions, arxius llegits, errors, correccions… | Només la seva tasca, el pla i els arxius que li calen |
| Com treballa | Amb molta informació que no ve al cas, es despista i oblida normes | Concentrat en una sola cosa, amb les seves normes i skills |
| Què torna | Tot queda al context principal | Un resum curt amb format fix (`status: …`) |

És la [paradoxa de l'arnès](#la-paradoxa-de-larnès) aplicada a cada agent: com més curt i més just és el context, millor treballa. A més, el context principal es manté net i dura més abans d'omplir-se.

La contrapartida: com que el subagent no veu la conversa, **qui el crida li ha d'enviar tot el que necessita** (la petició, el pla, els arxius). Per això [`coordinator.md`](.agents/agents/coordinator.md) diu *«Send it the request, the plan and the files involved: it does not see this conversation»*, i per això cada subagent acaba amb un format de resposta fix.

### Capçalera d'un agent

```yaml
---
description: Explore the project read-only and answer codebase questions.
mode: subagent
permissions:
  - action: "*"
    resource: "*"
    effect: deny
  - action: read
    resource: "*"
    effect: allow
  - action: grep
    resource: "*"
    effect: allow
  - action: glob
    resource: "*"
    effect: allow
  - action: shell
    resource: "git status *"
    effect: allow
  - action: shell
    resource: "git diff *"
    effect: allow
---
```

Atribut recomanat: `description` (és el que llegeix el model per decidir quin subagent crida). `mode` pot ser `primary`, `subagent` o `all`; si no l'indiques, és `primary`. Convé posar-lo sempre per deixar clar el rol.

`permissions` és una llista ordenada de regles. Cada regla té tres camps:

| Camp | Què és | Exemples |
|---|---|---|
| `action` | L'eina o acció | `read`, `grep`, `glob`, `edit`, `shell`, `subagent`, `skill`, `webfetch`, `websearch`, o `<servidor>_<eina>` per a un MCP |
| `resource` | Sobre què s'aplica: una ruta, una ordre, el nom d'un agent o d'una skill. Accepta `*` | `"*"`, `"git status *"`, `"code_reviewer"` |
| `effect` | Què passa | `allow` (permet), `ask` (demana permís a l'usuari) o `deny` (bloqueja) |

> **Format d'OpenCode 2.** En molts exemples d'internet trobaràs el format d'OpenCode 1: `permission` (un objecte), `bash` en lloc de `shell`, `task` en lloc de `subagent`, i `tools`. OpenCode 2 encara el llegeix, però el considera obsolet, i cada arxiu es llegeix en un sol format: no barregis camps dels dos en una mateixa capçalera.

`ask` serveix per a qualsevol acció, també per a `subagent`: es pot fer que un agent hagi de demanar permís abans de cridar-ne un altre, o abans de consultar una pàgina web.

> **Ordre de les regles:** quan diverses regles coincideixen, **guanya l'última**. Per això la regla general va primer i les excepcions després. Un agent nou, també un de propi, ho té **tot permès** per defecte (l'única excepció és llegir arxius `.env`, que demana permís): si vols que només pugui fer unes quantes coses, comença amb la regla que ho denega tot (`action: "*"`, `resource: "*"`, `effect: deny`) i afegeix a sota el que sí que pot fer. Si la posessis al final, no podria fer res.

### Exemples d'agents

**Arnès d'exemple d'aquesta carpeta** · a [`.agents/agents/`](.agents/agents/)

Un equip de cinc agents curts, en anglès com la resta de prompts de l'arnès: un agent **primari** que coordina i quatre **subagents**. Fixa't sobretot en els permisos: cada agent només té les eines que li calen.

| Agent | Funció | Permisos destacats |
|---|---|---|
| [`coordinator`](.agents/agents/coordinator.md) · primari | Planifica la petició, la delega a `implementer`, la fa revisar a `code_reviewer` i en fa l'informe | No pot editar; `subagent` només cap als quatre subagents; `shell` només `git status` i `git diff` |
| [`implementer`](.agents/agents/implementer.md) | Fa un canvi petit i diu quins arxius ha tocat | Pot editar; `shell` demana permís excepte `ls`, `node --check` i `npm test`; només la skill `static-web` |
| [`project_explorer`](.agents/agents/project_explorer.md) | Troba on és cada cosa al projecte i com es relacionen els arxius | `read`, `grep`, `glob`; no pot editar ni executar res |
| [`web_researcher`](.agents/agents/web_researcher.md) | Respon una pregunta externa amb fonts | Només `webfetch` i `websearch`; no veu el projecte |
| [`code_reviewer`](.agents/agents/code_reviewer.md) | Revisa un canvi i informa dels problemes, sense corregir-los | Només lectura (ni `edit` ni `shell`), i només les skills `code-review` i `static-web`. Per consultar una pàgina web (`webfetch`) ha de demanar permís |

Tots acaben amb un **format de resposta fix** (`status: …` i una línia per troballa). L'agent que els crida rep un resum curt i previsible, no tot el que han llegit.

**Projecte d'estudi (`projecteTeach`)** · a [`assets/projecteTeach/`](assets/projecteTeach/)

| Agent | Funció |
|---|---|
| `guided-teacher` | A partir d'una lliçó, fa preguntes i ajuda a estudiar |
| `lesson-reviewer` | Revisa que les lliçons siguin assequibles |
| `lesson-selector` | Escull una lliçó a partir d'un prompt |

Cada lliçó té tres arxius: la teoria de la lliçó, `exercises` (activitats pràctiques) i `assessment` (criteris per valorar si s'han assolit els resultats d'aprenentatge). Com la resta d'arnesos del curs, els agents són a `.agents/agents/` i `.opencode` és un enllaç a `.agents`. Si en copiar la carpeta l'enllaç no es conserva (passa a Windows sense el mode de desenvolupador), torna'l a crear com a l'apartat [Compartir l'arnès amb altres programes](#9-compartir-larnès-amb-altres-programes-agents). Per fer-ho servir: copia la carpeta `assets/projecteTeach/` fora del repositori de teoria, obre-hi OpenCode (`cd projecteTeach` i `opencode`), escull `guided-teacher` amb MAJ + TAB i demana «Anem a estudiar css-flexbox». Amb `"default_agent": "guided-teacher"` a `opencode.json` ja s'inicia amb aquest agent.

**Altres idees d'agents de desenvolupament**

| Agent | Instruccions clau |
|---|---|
| `backend-developer` | Segueix l'estructura existent, respecta els noms, no reescriguis codi no relacionat, executa els tests |
| `test-engineer` | Crea tests útils (casos normals, límit i d'error), prefereix JUnit simple, informa del resultat |
| `api-agent` | Revisa endpoints REST: validació, format de resposta, gestió d'errors |
| `security-agent` | Revisa validació d'entrades, SQL injection, contrasenyes, autorització. No modifica res si no se li demana |
| `release-agent` | Compila, executa tests, revisa el README i llista els riscos pendents |
| `database-agent` | Revisa entitats, repositoris, SQL i validació de dades sense tocar la lògica de negoci |
| `accessibility` | Comprova l'ús amb teclat i lectors de pantalla |
| `architect` | Proposa l'estructura de carpetes abans de començar |

## 5. Skills (`.agents/skills/`)

Les skills donen **experiència en un camp concret** del projecte: com es revisa un canvi, com han de ser les webs, quin format tenen els commits. L'agent decideix *quan i per què* aplicar una skill; la skill defineix *les normes, passos o criteris*.

Una skill no fa res sola i no és sempre al context. OpenCode només n'anuncia la `description` a l'agent; el contingut es carrega quan l'agent decideix que la tasca ho demana. Així el context es manté curt.

Cada skill és una carpeta amb un arxiu `SKILL.md`. Exemples d'aquesta carpeta, a [`.agents/skills/`](.agents/skills/):

```text
.agents/skills/
├── code-review/SKILL.md      checklist per revisar un canvi
├── static-web/SKILL.md       normes de les webs de webs/ (HTML, CSS i JS sense dependències)
└── commit-message/SKILL.md   format dels missatges de commit
```

**Per què una carpeta i no un sol fitxer?** Perquè una skill és un paquet: `SKILL.md` és l'entrada, l'únic fitxer obligatori, i la carpeta és el lloc on guardar tot el que les instruccions necessiten.

| Què hi ha | Què hi va | Exemple |
|---|---|---|
| `SKILL.md` | Les instruccions i quan s'ha de fer servir (obligatori) | Les normes de les webs del projecte |
| `scripts/` | Codi que l'agent executa en lloc de reescriure'l cada vegada | Un script que comprova els enllaços |
| `references/` | Documentació llarga, que només es llegeix quan cal | Una guia d'estil o la descripció d'una API |
| `assets/` | Fitxers que l'agent copia o omple | Una plantilla de pàgina |

L'agent només obre aquests fitxers quan `SKILL.md` l'hi diu («llegeix `references/guia.md`», «executa `scripts/comprova.js`»), de manera que no gasten context fins que calen. Les rutes són relatives a la carpeta de la skill, i per això funciona igual on es copiï. Dos avisos: un script només s'executa si l'agent té permís de `shell` per fer-ho, i el nom de la carpeta ha de coincidir amb el `name` de la capçalera perquè la skill funcioni també en altres programes. Les skills del curs són d'un sol fitxer.

El `SKILL.md` comença amb la capçalera i continua amb el contingut en Markdown:

```markdown
---
name: static-web
description: Rules for small static websites in the webs/ folder (plain HTML, CSS and JavaScript, no build step). Use it when creating, modifying or reviewing a page in webs/.
---

## Rules
- Plain HTML, CSS and JavaScript: no frameworks, no build step.
- …
```

Al cos s'hi espera: l'objectiu, quan es fa servir, el procediment o les normes, i el resultat esperat. Les tres d'exemple segueixen aquest esquema.

L'identificador de la skill és el **nom de la carpeta** (en minúscules i guions); `name` només és l'etiqueta que es mostra, i convé que sigui igual. L'atribut imprescindible és `description`: sense ella, la skill no s'anuncia al model. La `description` és l'única part que l'agent veu abans de carregar la skill: ha de dir **de què tracta i quan s'ha de fer servir**.

### Relació agent ↔ skill

El subagent [`code_reviewer`](.agents/agents/code_reviewer.md) fa les dues coses que lliguen un agent amb una skill. A la capçalera, els permisos limiten *quines* skills pot carregar:

```yaml
permissions:
  - action: "*"
    resource: "*"
    effect: deny
  # … read, grep i glob (allow) i webfetch (ask)
  - action: skill
    resource: "code-review"
    effect: allow
  - action: skill
    resource: "static-web"
    effect: allow
```

I al cos, les instruccions diuen *quan* les ha de carregar. `code-review` és la carpeta de la skill: `.agents/skills/code-review/SKILL.md`.

```text
- Load the `code-review` skill and follow its checklist.
- If the change touches HTML, CSS or JavaScript, also load the `static-web` skill and check its rules.
```

`static-web` també és útil per a l'agent `build` quan crea una web nova (per exemple, els [prompts one-shot](assets/one-shot-prompts.md) de la sessió 01): la carrega pel seu compte quan la tasca toca `webs/`.

Altres idees: `localstorage-review`, `responsive-layout`, `form-validation`, `json-schema-design`, `error-handling`.

## 6. Commands (`.agents/commands/`)

Una comanda és un **prompt desat**: un procediment que es repeteix igual cada vegada i que l'usuari executa amb `/nom`. Cada comanda és un arxiu Markdown a `.agents/commands/`, i el nom de l'arxiu és el nom de la comanda: `review.md` és `/review`.

La diferència amb una skill és qui la posa en marxa: una comanda l'executa **l'usuari**; una skill la carrega **un agent**.

Exemples d'aquesta carpeta, a [`.agents/commands/`](.agents/commands/):

| Comanda | Què fa | Agent |
|---|---|---|
| [`/implement <petició>`](.agents/commands/implement.md) | Implementa un canvi petit amb l'equip: planifica, implementa, revisa | `coordinator` (primari) |
| [`/review`](.agents/commands/review.md) | Revisa els canvis sense commit | `code_reviewer` (subtasca) |
| [`/explain <tema>`](.agents/commands/explain.md) | Explica com funciona una part del projecte | `project_explorer` (subtasca) |
| [`/commit`](.agents/commands/commit.md) | Fa el commit seguint la skill `commit-message` | l'agent actual |

```markdown
---
description: Review the current uncommitted changes with the code_reviewer agent.
agent: code_reviewer
subagent: true
---

Review the uncommitted changes in this project. $ARGUMENTS

Changed files:

!`git status --short --untracked-files=all`

Diff:

!`git diff HEAD`
```

**Una command és un sol fitxer**, i no una carpeta com una skill, perquè és un sol prompt: no hi ha res per empaquetar. Això és el que hi pot haver:

| Què hi ha | Què fa | Exemple |
|---|---|---|
| `description` | El text que surt a la llista de comandes | `Review the uncommitted changes` |
| `agent` | Qui l'executa; sense, l'agent actual | `agent: code_reviewer` |
| `subagent` | `true`: en una sessió filla, i només en torna l'informe | `subagent: true` |
| El cos | El prompt que s'envia a l'agent | `Review the uncommitted changes…` |
| `$ARGUMENTS` | El text que s'escriu després de la comanda | `/audit webs/clock.html seguretat` |
| `$1`, `$2`… | Cada argument per separat | `/compara main dev` |
| `` !`ordre` `` | Executa una ordre i n'enganxa la sortida al prompt | `` !`git diff HEAD` `` |

L'arxiu té la mateixa estructura que un agent: capçalera YAML i cos. Atribut recomanat: `description` (és el text que surt a la llista de comandes). `agent` és opcional: si no s'indica, la comanda s'executa amb l'agent actual; si és un subagent, s'executa en una sessió filla, en segon pla (`subagent: true` ho força, encara que l'agent sigui primari). El cos de l'arxiu és el prompt que s'envia, i pot fer servir:

Amb `` !`git diff HEAD` `` el revisor rep el diff ja fet, i per això pot treballar sense permís de `shell`. `git diff` no mostra els arxius nous que encara no són a git: per això la comanda també enganxa la llista de `git status`, amb `--untracked-files=all`, i el revisor els llegeix amb `read`. Dins d'una comanda desada, `@arxiu` no s'expandeix: és text normal. Si cal el contingut d'un arxiu, demana a l'agent que el llegeixi o enganxa'l amb `` !`cat arxiu` ``.

### Com es fan servir

**Dins d'OpenCode.** Escriu `/` i tria la comanda de la llista; el que escrius a continuació són els arguments:

```text
/review
/explain com es desen les notes
/commit
```

**Des del terminal.** `opencode run` (veure [OpenCode des de la línia de comandes](01%20-%20Agents%20IA%20i%20OpenCode.md#16-opencode-des-de-la-línia-de-comandes)) no executa comandes `/nom`: envia el text tal com l'escrius, sense expandir-lo (comprovat amb OpenCode 2.2.7). Per fer servir una comanda en un script, adjunta-li l'arxiu:

```bash
opencode run --file .agents/commands/review.md "Segueix les instruccions de l'arxiu adjunt"
```

Així l'agent rep el text de la comanda, però les marques `$ARGUMENTS` i `` !`ordre` `` no s'expandeixen. A la sessió 03 farem servir aquesta manera de treballar per a les tasques programades.

### Commands a altres programes

Les comandes **no són compatibles entre programes**: cada un les defineix a la seva manera, i Codex ni tan sols té una carpeta de comandes al projecte.

| | OpenCode | Claude Code | Codex |
|---|---|---|---|
| On es defineix | `nom.md` a `.opencode/commands/` (al curs, `.agents/commands/`) | `nom.md` a `.claude/commands/` | No en té, fa servir skills |
| Com es crida | `/nom` | `/nom` | `$nom` (d'una skill) |
| Arguments | `$ARGUMENTS`, `$1`, `$2`… | `$ARGUMENTS` | El text que escrius després del nom |
| Exemple: el fitxer diu `Revisa $ARGUMENTS` | `/review app.js` → «Revisa app.js» | `/review app.js` → «Revisa app.js» | `$review app.js` → la skill rep «app.js» |
| La pot activar el model tot sol? | No: només quan l'escrius | Sí, tret que hi posis `disable-model-invocation: true` | Sí, si la tasca encaixa amb la descripció |

- **OpenCode** manté els dos conceptes separats: la comanda la dispara l'usuari, i la skill la carrega l'agent quan la necessita.
- **Codex** tenia comandes personals a `~/.codex/prompts/`, cridades amb `/prompts:nom`, però estan obsoletes: ara el procediment s'escriu com a skill i es crida pel nom.
- **Claude Code** ha unit les comandes amb les skills: els fitxers de `.claude/commands/` continuen funcionant, però es comporten com una skill que també es pot cridar amb `/nom`.

A la pràctica, una comanda del curs (`/review`, `/implement`) no es pot copiar tal qual a un altre programa: cal tornar-la a escriure. Les skills sí que es comparteixen (veure [Compartir l'arnès amb altres programes](#9-compartir-larnès-amb-altres-programes-agents)).

### La comanda `/review`

Revisa els canvis que encara no tenen commit. Es pot escriure sola o seguida d'un text en llenguatge natural que diu en què s'ha de fixar el revisor; la comanda l'afegeix al prompt amb `$ARGUMENTS`:

```text
/review
/review fixa't sobretot en l'accessibilitat
```

La cadena completa del que passa:

```mermaid
flowchart LR
  U["/review"] --> C["Command review.md<br/>enganxa git status i git diff"]
  C --> A["Agent code_reviewer<br/>només lectura"]
  A --> S["Skills code-review<br/>i static-web"]
  S --> R["Informe:<br/>PASS o CHANGES_REQUIRED"]
```

Altres idees: `/review-current-task`, `/check-harness`, `/generate-tasks`, `/verify-app`, `/update-readme`.

### La comanda `/implement`

`/implement` és la comanda que ho recull tot. Després de la comanda s'escriu la petició en llenguatge natural: què s'ha d'implementar.

```text
/implement Afegeix un mode fosc a clock.html
```

S'executa amb el `coordinator` (agent primari), que planifica i delega: l'`implementer` fa el canvi carregant la skill `static-web`, i el `code_reviewer` el revisa amb `code-review`. Si el revisor troba problemes, el `coordinator` els torna a l'`implementer`. La veurem en marxa a l'apartat [L'arnès d'exemple en marxa](#10-larnès-dexemple-en-marxa).

## 7. Eines i MCP

### Tools (eines pròpies)

Una **eina** és una acció que el model pot cridar: llegir un arxiu, executar una ordre, obrir una pàgina.

- **Integrades.** OpenCode ja en porta: `read`, `edit`, `shell`, `webfetch`… Són les que surten a `action` als permisos.
- **Pròpies.** Es defineixen dins d'un **plugin**: un programa en TypeScript o JavaScript que OpenCode carrega des de `.agents/plugins/`. Un plugin no és el mateix que una eina: pot afegir eines, però també altres coses (ganxos, comandes, agents). Al curs només el farem servir per afegir eines. Un exemple complet és a [`assets/plugin-validate-json.ts`](assets/plugin-validate-json.ts): un plugin que registra l'eina `validate_json`.

**Les eines no són compatibles entre programes.** OpenCode, Claude Code o Codex defineixen les eines cadascun a la seva manera, i les d'un no serveixen per a un altre. Per això no hi entrem en detall: al curs en farem servir molt poques de pròpies.

### MCP

**MCP** (*Model Context Protocol*) és un protocol comú per oferir eines a qualsevol programa d'arnès. Resol justament el problema anterior:

- **És compatible entre programes.** El mateix servidor MCP serveix per a OpenCode, Claude Code o Codex.
- **Són servidors.** Un MCP és un programa que s'engega al nostre sistema (o en un servei a internet) i ofereix les seves eines a l'agent que s'hi connecta.
- **Molts ja estan fets.** GitHub, Playwright (navegador), Google Sheets… Només cal connectar-los.

Els servidors es connecten a `opencode.json`, i el codi d'un MCP propi es guarda a `.agents/mcp/`. Hi dedicarem tota la sessió 05: instal·lació, tokens, els MCP de GitHub i Playwright, i un MCP propi (`deliveries`).

| | Eina pròpia | MCP |
|---|---|---|
| Què és | Un arxiu petit | Un servidor |
| Qui el pot fer servir | Només OpenCode | Qualsevol programa d'arnès |
| Quan | Una comprovació concreta del projecte | Un servei que ja existeix fet, o que han de compartir diversos programes |

## 8. Resum de les peces

| Peça | Qui la fa servir | Quan |
|---|---|---|
| `AGENTS.md` | Tots els agents | Sempre (és al context) |
| agent | L'usuari (MAJ + TAB) o un altre agent | Quan cal un rol concret |
| skill | Un agent | Quan la tasca toca aquell camp |
| command | L'usuari (`/nom`) | Procediments repetits |
| eina pròpia | Un agent | Comprovacions petites del projecte |
| MCP | Un agent | Serveis externs o compartits (sessió 05) |

## 9. Compartir l'arnès amb altres programes (`.agents/`)

Si fas servir més d'un agent (OpenCode, Claude Code, Codex…), no vols mantenir dues còpies de les mateixes instruccions. `.agents/` és una carpeta neutra, no lligada a cap programa, on es poden guardar les peces comunes.

### Què llegeix OpenCode sense fer res

| Peça | On la busca OpenCode | Cal enllaç? |
|---|---|---|
| Instruccions | `AGENTS.md` (OpenCode 2 no llegeix `CLAUDE.md`) | No: `AGENTS.md` ja és el format comú |
| Skills | `.opencode/skills/`, `.agents/skills/` i `.claude/skills/` (i les equivalents globals a `~/`) | No |
| Agents | Només `.opencode/agents/` (i `~/.config/opencode/agents/`) | Sí |
| Commands | Només `.opencode/commands/` (i `~/.config/opencode/commands/`) | Sí |
| Plugins (eines pròpies) | Només `.opencode/plugins/` | Sí (i només els entén OpenCode) |
| MCPs, `opencode.json` | `opencode.json` a l'arrel | No: són configuració pròpia d'OpenCode |

Proposta del curs: **tot l'arnès viu a `.agents/`** (agents, commands, skills, plugins) i `.opencode` és només un **enllaç simbòlic** a `.agents`. Així hi ha una sola còpia, OpenCode la veu com a `.opencode/` i els altres programes la troben a `.agents/`.

Per a les instruccions no cal cap enllaç: OpenCode, Codex i les versions actuals de Claude Code llegeixen `AGENTS.md`.

```text
projecte/
├── AGENTS.md
├── opencode.json
├── .agents/            ← carpeta real
│   ├── agents/
│   ├── commands/
│   ├── skills/
│   └── plugins/
└── .opencode → .agents ← enllaç
```

### Crear l'enllaç

Executa-ho des de l'arrel del projecte. Si un projecte ja té un `.opencode/` real (per exemple, un projecte anterior al curs), primer canvia-li el nom a `.agents`; si no, crea `.agents` buida. A l'exemple de l'apartat [L'arnès d'exemple en marxa](#10-larnès-dexemple-en-marxa), el pas 2 ja crea l'enllaç.

**Linux / macOS**

```bash
mv .opencode .agents          # si ja existeix .opencode/; si no: mkdir .agents
ln -s .agents .opencode
ls -l                         # ha de mostrar: .opencode -> .agents
```

L'ordre és `ln -s DESTÍ NOM_DE_L_ENLLAÇ`: primer la carpeta real, després el nom de l'enllaç. La ruta del destí és relativa a la carpeta on es crea l'enllaç; com que totes dues són a l'arrel, n'hi ha prou amb `.agents`, i l'enllaç continua funcionant si mous o clones el projecte.

**Windows (PowerShell)**

```powershell
Rename-Item .opencode .agents          # si ja existeix .opencode\; si no: New-Item -ItemType Directory .agents
cmd /c mklink /D .opencode .agents
Get-Item .opencode | Select-Object Name, LinkType, Target
```

Fem servir `mklink` (a través de `cmd /c`) perquè desa la ruta relativa tal com l'escrius, igual que `ln -s`. Amb `New-Item -ItemType SymbolicLink`, Windows PowerShell 5.1 resol la ruta relativa respecte a la carpeta actual i la desa com a absoluta.

A Windows, crear enllaços simbòlics necessita el **mode de desenvolupador** activat (*Configuració › Sistema › Per a desenvolupadors*) o obrir PowerShell com a administrador. Si no és possible, l'alternativa és una *junction*, que no necessita permisos: `cmd /c mklink /J .opencode .agents`. Windows la desa amb la ruta absoluta, de manera que es trenca si mous el projecte i no es desa a git.

### Enllaços i git

- Git desa l'enllaç com un enllaç, no com una còpia de la carpeta. A Linux i macOS funciona sense fer res.
- A Windows, Git només recrea els enllaços si està activat: `git config --global core.symlinks true` (i el mode de desenvolupador). Si no, en clonar el repositori apareix un arxiu de text amb la ruta en lloc de la carpeta.
- Les *junctions* no es desen a git: cada persona les ha de crear després de clonar.
- **Fes sempre servir les rutes de `.agents/`**, als prompts i a git. Git no accepta rutes que passen per un enllaç: `git add .opencode/commands/next-task.md` falla amb *beyond a symbolic link*; cal `git add .agents/commands/next-task.md` (o `git add -A`). Per això tots els prompts del curs escriuen `.agents/…`.

### Què no és fiable

Tenir una sola carpeta per a tots els programes té un preu. Aquesta taula resumeix què es comparteix de debò:

| Peça | Es comparteix? | Què cal vigilar |
|---|---|---|
| `AGENTS.md` | Sí | El llegeixen tots tres. Si hi ha també un `CLAUDE.md`, Claude Code llegeix només aquell |
| Skills | Sí | Amb l'enllaç, OpenCode les pot trobar dues vegades |
| Agents | A mitges | Els permisos i el model canvien: comparteix només `description` i les instruccions |
| Commands | A mitges | `agent`, `subagent` i `$ARGUMENTS` no s'interpreten igual |
| Plugins | No | Només els entén OpenCode |

En detall:

- **El format dels agents no és el mateix a tots els programes.** A OpenCode la capçalera fa servir `mode`, `permissions` i `model` amb noms de proveïdor d'OpenCode; Claude Code, per exemple, fa servir `tools` i altres noms de model. Un agent compartit pot funcionar en un programa i en un altre perdre els permisos sense avisar. Comparteix agents només si fas servir els camps comuns (`description` i el text de les instruccions) i deixa els permisos a cada programa.
- **Els commands** tenen el mateix problema: `agent`, `subagent` o els arguments (`$ARGUMENTS`) no s'interpreten igual a tots els programes.
- **Els enllaços simbòlics no estan documentats a OpenCode.** Avui funcionen perquè el sistema operatiu els resol, però no hi ha cap garantia. Si un agent o una skill no apareix, comprova primer l'enllaç (`ls -l` o `Get-Item`).
- **Cada skill es troba dues vegades.** OpenCode busca skills a `.opencode/skills/` i també a `.agents/skills/`, i amb l'enllaç són la mateixa carpeta. Són el mateix arxiu, de manera que el contingut no pot ser diferent, però no està documentat si OpenCode les compta un cop o dues. Si veus una skill repetida o un avís de nom duplicat, és per això.
- **Arxius propis d'OpenCode dins `.agents/`.** Si fas servir plugins (veure [Eines i MCP](#7-eines-i-mcp)), OpenCode hi pot crear `package.json` i `node_modules/`. Afegeix `.agents/node_modules/` al `.gitignore`. L'MCP propi de la sessió 05 també viu aquí (`.agents/mcp/deliveries/`).
- **Els altres programes veuen agents amb format d'OpenCode.** Veure el primer punt: és el preu de tenir una sola carpeta.
- **Un sol arxiu d'instruccions.** OpenCode 2 només llegeix `AGENTS.md` (OpenCode 1 feia servir `CLAUDE.md` si no n'hi havia). Claude Code llegeix `AGENTS.md` quan no hi ha cap `CLAUDE.md`; si hi són tots dos, només fa cas del `CLAUDE.md`. En un projecte antic que tingui tots dos, passa'n el contingut a `AGENTS.md` i esborra el `CLAUDE.md`.

---

## 10. L'arnès d'exemple en marxa

Fins ara hem vist les peces per separat. Ara les fem treballar juntes en un projecte real: creem una comanda nova, `/audit`, l'apliquem a un rellotge de mostra i després demanem una correcció per observar com el `coordinator` delega, com els subagents carreguen skills i com el revisor torna el canvi si no és correcte.

> **Quin repositori?** En aquesta sessió en fas servir dos, i no es barregen mai:
>
> | Repositori | Què hi va |
> |---|---|
> | `ia-02-harness-sdd` (nou) | Només l'exemple d'aquesta secció |
> | `lliuraments` (el de la T1) | La tasca T2 (veure [Tasca T2: arnès SDD a «Lliuraments»](#11-tasca-t2-arnès-sdd-a-lliuraments)): l'arnès del projecte del curs |
>
> Obre sempre OpenCode dins de la carpeta del repositori on vols treballar.

### Pas 1 · Repositori nou i buit

Crea a GitHub un repositori nou i buit `ia-02-harness-sdd`, clona'l i obre OpenCode **dins de la carpeta del repositori** (`cd ia-02-harness-sdd` i `opencode`), com a la sessió 01 (veure [Git sense comandes](01%20-%20Agents%20IA%20i%20OpenCode.md#17-git-sense-comandes)). L'exemple s'executa en aquesta carpeta. Demana a l'agent el `.gitignore` amb el mateix prompt de la sessió 01.

Perquè hi hagi alguna cosa per auditar, copia-hi el rellotge de mostra [`assets/clock-audit.html`](assets/clock-audit.html) del repositori del curs, amb el nom `webs/clock.html`. És un rellotge senzill amb uns quants errors posats expressament:

```bash
mkdir webs
cp <repositori-del-curs>/teoria/assets/clock-audit.html webs/clock.html
```

A PowerShell: `mkdir webs` i `Copy-Item <repositori-del-curs>\teoria\assets\clock-audit.html webs\clock.html`.

### Pas 2 · Copia l'arnès d'exemple

L'arnès d'exemple és la carpeta [`teoria/.agents`](.agents/) del repositori del curs (la que hi ha al costat d'aquests apunts, no cap altra). Copia-la a l'arrel del teu repositori i crea l'enllaç (veure [Compartir l'arnès amb altres programes](#9-compartir-larnès-amb-altres-programes-agents)):

```bash
cp -R <repositori-del-curs>/teoria/.agents .
ln -s .agents .opencode
```

A PowerShell: `Copy-Item -Recurse <repositori-del-curs>\teoria\.agents .` i `cmd /c mklink /D .opencode .agents`.

Escriu `/reload` perquè OpenCode carregui l'arnès (sortir i tornar a entrar no n'hi ha prou: el servidor d'OpenCode continua en marxa). Amb MAJ + TAB hauria d'aparèixer l'agent `coordinator`; escrivint `/` hi ha d'haver `/implement`, `/review`, `/explain` i `/commit`.

### Pas 3 · Crea la comanda `/audit`

L'arnès d'exemple porta quatre comandes. N'hi afegim una de nostra: `/audit`, que audita un fitxer, una carpeta o tot el projecte i en fa un informe, sense tocar res. El que escrius després de la comanda diu **què** s'audita i **amb quin enfocament**.

Amb l'agent `build` (MAJ + TAB), executa aquest prompt. El tens a punt per copiar a [prompts-02-harness.md](assets/prompts-02-harness.md):

```text
Crea l'arxiu .agents/commands/audit.md amb exactament aquest contingut, sense afegir-hi ni treure'n res:
---
description: Audit a file, a folder or the whole project and report problems. Read-only.
agent: code_reviewer
subagent: true
---

Audit this project and report the problems you find. Do not change any file.

Request: $ARGUMENTS

- Target: the file or folder named in the request. If there is none, the whole project, without `.agents/`, `.git/` and `node_modules/`.
- Focus: security, interface, patterns, accessibility or performance, as named in the request, in any language. Report only findings of that focus. If no focus is named, do a general audit.
- Report at most 10 findings, the most serious first. Use this format instead of your usual answer format, one line per finding: severity (high, medium or low), file and line, the problem, and the proposed fix.
- If the project is large, audit the main files and list the ones you skipped.
- Write the report in Catalan.
```

Fixa't en les tres peces de la comanda (veure [Commands](#6-commands-agentscommands)):

| Peça | Què fa |
|---|---|
| `agent: code_reviewer` | L'executa el revisor, que només pot llegir: una auditoria no ha de canviar res |
| `subagent: true` | S'executa en una sessió filla, i a la conversa principal només hi arriba l'informe |
| `$ARGUMENTS` | El text que escrius després de `/audit`: què s'audita i amb quin enfocament |

Escriu `/reload` perquè OpenCode carregui la comanda: escrivint `/` hi ha d'haver `/audit`.

### Pas 4 · Fes servir `/audit`

Prova-la dues vegades, una cada cop. Primer, una auditoria **general** d'un fitxer:

```text
/audit webs/clock.html
```

Després, del mateix fitxer, però **només de seguretat**:

```text
/audit webs/clock.html seguretat
```

Els enfocaments són `seguretat`, `interfície`, `patrons`, `accessibilitat` i `rendiment`. L'informe té com a màxim deu troballes, de més greu a menys, cadascuna amb el fitxer i la línia, el problema i la correcció proposada.

**Comprova-ho:** les dues respostes són diferents? La de seguretat només parla de seguretat? Obre `webs/clock.html`: l'auditoria no l'ha tocat, perquè el revisor no pot editar.

### Pas 5 · Corregeix les troballes amb `/implement`

L'informe diu què falla i proposa la correcció, però no canvia res. Per aplicar les correccions, demana-les a l'equip a la mateixa sessió, just després de l'auditoria de seguretat, perquè l'informe encara és a la conversa:

```text
/implement Corregeix a webs/clock.html les troballes de l'informe de seguretat
```

Si només en vols corregir una, o has obert una sessió nova i l'informe ja no hi és, copia la línia de la troballa darrere del prompt:

```text
/implement A webs/clock.html, corregeix aquesta troballa de l'auditoria: <enganxa aquí la línia de la troballa>
```

`/audit` la feia un sol agent, de només lectura. `/implement` la fa l'equip sencer.

### Pas 6 · Què has d'observar

Amb `/audit` ja has vist dues coses: **els arguments canvien l'informe**, i **el revisor no pot editar**, només informa. No és una promesa del model: és el permís de l'agent `code_reviewer`.

Amb `/implement` treballa l'equip sencer. Fixa't en el recorregut:

```mermaid
flowchart LR
  U["/implement"] --> C["coordinator<br/>primari: pla"]
  C -->|subagent| W["web_researcher<br/>si cal buscar informació"]
  C -->|subagent| I["implementer<br/>skill static-web"]
  I --> C
  C -->|subagent| R["code_reviewer<br/>skills code-review<br/>i static-web"]
  R -->|CHANGES_REQUIRED| I
  R -->|PASS| F["Informe<br/>i /commit"]
```

| Què | On es veu a OpenCode |
|---|---|
| **Agent primari** | La comanda s'executa amb el `coordinator`: el seu nom surt al costat de les respostes |
| **Pla** | El pla curt que escriu el `coordinator` abans de delegar |
| **Subagents** | Cada crida `subagent` obre una sessió filla amb el nom del subagent. Pots entrar-hi per veure què ha fet i tornar a la sessió principal |
| **Skills** | Dins de la sessió filla, una crida `skill` amb `static-web` o `code-review` |
| **Permisos** | Si l'`implementer` vol executar una ordre que no és a la llista, OpenCode te'n demana permís. El `coordinator` no pot editar: si ho intenta, no pot |
| **Bucle de revisió** | Si el revisor respon `CHANGES_REQUIRED`, el `coordinator` torna les línies de problema a l'`implementer` (com a màxim dues vegades) |
| **Context net** | A la sessió principal només arriben les respostes curtes amb format fix (`status: …`), no tot el que han llegit els subagents. Cada subagent ha treballat amb un context curt i just (veure [Agents](#4-agents-agentsagents)) |

Obre `webs/clock.html` al navegador i comprova que el rellotge continua funcionant. Torna a executar `/audit webs/clock.html seguretat`: les troballes han desaparegut? Quants tokens ha gastat la correcció (ho mostra la informació de la sessió)?

### Pas 7 · Revisa i fes el commit

1. `/review`: torna a revisar els canvis, ara amb el diff enganxat per la comanda.
2. `/commit`: proposa un missatge seguint la skill `commit-message` i el mostra abans de fer el commit.
3. Demana el push a `main`.

## 11. Tasca T2: arnès SDD a «Lliuraments»

**SDD** (*Spec Driven Development*): les tasques escrites defineixen què s'ha de construir i com es valida. En aquesta sessió es munta l'arnès que implementa **una** tasca cada cop amb `/next-task`. A la sessió 03 farem que treballi sol, amb un bucle.

Les tasques són fitxers Markdown, un per tasca, a `tasks/`. Cada fitxer diu què s'ha d'aconseguir, el context, els límits (*Do not*), els criteris d'acceptació i les proves. L'ordre i l'estat de les tasques són en un sol lloc: la secció `## Tasks` de `PLAN.md`, amb una línia per tasca.

```markdown
## Tasks

1:[done] T01 · Serve the app and show the table
2:[ready] T02 · Mark a delivery
3:[backlog] T03 · Manage the students
```

El número és la prioritat. Una tasca `[backlog]` depèn d'una altra que encara no està feta; `[ready]` es pot començar; mentre s'hi treballa passa per `[in progress]` i `[in review]`; i `[done]` vol dir validada i amb el seu commit. Si la validació falla, torna a `[ready]` amb el motiu escrit a la línia de sota. A la [sessió 03](03%20-%20ATD%20i%20treball%20aut%C3%B2nom.md) veurem com es descompon un projecte en tasques d'aquesta mena.

```mermaid
flowchart LR
  P["/next-task"] --> O["Orchestrator<br/>llegeix PLAN.md<br/>tria la primera [ready]"]
  O --> PR["Programmer<br/>implementa només<br/>aquesta tasca"]
  PR --> R["Reviewer<br/>valida criteris,<br/>projecte i accessibilitat"]
  R -->|passa| D["Orchestrator<br/>marca [done]<br/>i fa el commit"]
  R -->|falla| F["Torna a [ready]<br/>amb el motiu"]
```

### La pràctica és la tasca

En aquesta sessió no hi ha una pràctica a part: l'activitat és la **T2**, i es fa directament al repositori `lliuraments`, el del projecte del curs. Cada alumne munta de zero l'arnès del seu projecte, peça a peça, amb un prompt per a cada una. El docent va marcant el ritme i resol dubtes, però no la fa per ells.

👉 Tots els passos i els prompts són a l'enunciat: [enunciats/02 - Tasca T2.md](../enunciats/02%20-%20Tasca%20T2.md).

| Quan | Passos | Què es fa |
|---|---|---|
| Primer bloc (80 min) | 1–7 | L'arnès: enllaç `.opencode`, estructura, agents, `/next-task`, skills, validació amb `npm test` i `AGENTS.md` |
| Segon bloc (35 min) | 8–10 | Les tres tasques a `tasks/` i la secció `## Tasks` de `PLAN.md`, una execució de `/next-task` (la T01), i l'etiqueta `t2` |

El que es munta aquí no és un exercici que es llença: les tasques següents el fan créixer. La T3 hi afegeix una segona comanda amb tasques en Markdown i el bucle que acaba l'aplicació, la T5 els MCP i Playwright, i la T8 el fa servir per comparar models.

L'enunciat també explica per què una tasca s'ha de **validar** amb proves i no només revisar, i com surten les tasques del `PLAN.md` de cada alumne.

A classe només s'executa `/next-task` un cop, per fer la T01. **L'aplicació queda a mitges expressament**: mostra la taula però encara no es pot editar. La T02 i la T03 es queden pendents, i a la sessió 03 serà un bucle agèntic qui les faci, sense que calgui tornar a escriure la comanda. Fer-les ara a mà és una ampliació opcional.

## Resum

- L'arnès és el «sistema operatiu» de l'agent: context, eines, memòria i verificació.
- `AGENTS.md` fixa les normes; agents, skills i commands les especialitzen.
- Una tasca només està feta quan s'ha **validat**.
