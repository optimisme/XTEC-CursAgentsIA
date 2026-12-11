# 06 · Serveis de Google per a agents

> **Objectius de la sessió**
> - Conèixer les tres maneres que té un agent d'arribar a Google: compte de servei, OAuth i el navegador.
> - Connectar l'agent amb Google Sheets amb un compte de servei.
> - Saber quan cal OAuth i quin límit real hi posa.
>
> Cal haver fet la [sessió 05](05%20-%20MCPs.md). Allà, GitHub i Playwright es van instal·lar **globalment**. Els MCPs de Google, en canvi, van **al projecte** (`opencode.json` del repositori), amb les credencials a la carpeta `.secrets/` del projecte: cada projecte fa servir els seus documents i el seu compte.

> 📋 Tots els prompts d'aquesta sessió, en ordre, són a [`assets/prompts-06-google.md`](assets/prompts-06-google.md).

| Bloc | Temps |
|---|---|
| Explicació · tres maneres d'arribar a Google, quan cal OAuth, global o al projecte (veure [Tres maneres d'arribar a Google](#tres-maneres-darribar-a-google)) | 10 min |
| Demostració del professor · el full, al navegador integrat de l'aplicació d'escriptori (veure [Demostració: el full, al navegador integrat](#demostració-el-full-al-navegador-integrat)) | 10 min |
| Activitat · compte de servei i MCP de Google Sheets, que inclou la tasca T6 (veure de [Compte de servei (Sheets i Drive)](#1-compte-de-servei-sheets-i-drive) a [MCP de Google Sheets](#2-mcp-de-google-sheets)) | 35 min |
| **Total a classe** | **55 min** (20 min d'explicació i demostració, i 35 min d'activitat) |
| Abans de classe | Recomanat: fer els passos de la consola de Google (veure [Compte de servei (Sheets i Drive)](#1-compte-de-servei-sheets-i-drive)) i instal·lar `uv` (veure [Requisits](#0-requisits)). Són clics, i a classe ocupen bona part dels 35 minuts |
| Fora de classe | Acabar la T6, si no ha donat temps. Opcional: Gmail amb OAuth (veure de [OAuth (Gmail)](#3-oauth-gmail) a [Una comanda per a Gmail](#5-una-comanda-per-a-gmail)), ≈ 1 h |

Aquest tema es fa el mateix dia que el [tema 05](05%20-%20MCPs.md): entre tots dos, 3 h.

## Tres maneres d'arribar a Google

| | Compte de servei | OAuth | Navegador |
|---|---|---|---|
| Qui accedeix | Un «usuari robot» amb el seu propi correu | Tu, amb un abast limitat | Tu, amb tota la teva sessió |
| Què veu | Només el que comparteixes amb ell | El que permetis en autoritzar | Tot el que veus tu |
| Preparació | Consola de Google Cloud i una clau | Consola, client OAuth i consentiment | Iniciar sessió, i prou |
| On funciona | Terminal i aplicació d'escriptori | Terminal i aplicació d'escriptori | El navegador integrat, només a l'aplicació d'escriptori |
| Per a què | Automatismes sobre documents compartits | Correu, agenda, actuar en nom teu | Treballar conversant, mirant el document |
| Ús al curs | Sheets, a l'activitat i a la T6 | Gmail, com a ampliació | Demostració del professor |

Les dues primeres passen per un MCP i una API: funcionen sense ningú davant, i són les que serveixen per a automatismes. La tercera no necessita cap configuració, però l'agent hi té tot el que tens tu.

### Quan cal OAuth?

Un compte de servei és un usuari a part: només veu el que algú comparteix amb ell. Això n'hi ha prou per a documents, però no per a tot. Cal OAuth quan:

- **El servei és personal i no es pot compartir amb un robot**: el correu (Gmail), l'agenda (Calendar), els contactes.
- **L'agent ha d'actuar en nom teu**: enviar un correu, crear un document a la teva unitat. Un compte de servei no té espai propi a Drive i no pot crear documents.
- **L'MCP ho demana**: l'MCP oficial de Google per a Workspace, per exemple, funciona amb OAuth i no amb comptes de servei.

Amb OAuth autoritzes l'accés una vegada, en una pantalla de consentiment, i tries l'**abast** (*scope*): per exemple, `gmail.readonly` només deixa llegir. L'abast és un límit real, perquè l'aplica Google i no l'agent. Als apartats [OAuth (Gmail)](#3-oauth-gmail) a [Una comanda per a Gmail](#5-una-comanda-per-a-gmail) hi ha l'exemple complet, com a ampliació.

> **Repositori de la sessió:** aquesta pràctica es fa directament al repositori **`lliuraments`**, no en un de nou: obre-hi OpenCode (`cd lliuraments` i `opencode`). El resultat de la pràctica de Google Sheets és la tasca T6. Les credencials de Google aniran a `.secrets/`, que ja és al `.gitignore`.

---

## 0. Requisits

Els MCPs d'aquesta sessió necessiten dues eines que fins ara no calien:

| Eina | Per a què | Comprova-ho |
|---|---|---|
| **Node.js 24.22 o superior** | El RAG de la sessió 07 necessita la 24.22, i l'MCP de Gmail de l'ampliació (`@klodr/gmail-mcp`), la 24.18 o superior | `node --version` |
| **`uv`** (gestor de paquets de Python) | L'MCP de Google Sheets s'executa amb `uvx` | `uvx --version` |

Si et falta Node.js 24, instal·la la versió LTS des de <https://nodejs.org>. Per instal·lar `uv`:

```bash
# macOS i Linux
curl -LsSf https://astral.sh/uv/install.sh | sh
```

```powershell
# Windows (PowerShell)
powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
```

A macOS també el pots instal·lar amb `brew install uv`. Després, tanca i torna a obrir el terminal.

## 1. Compte de servei (Sheets i Drive)

1. A <https://console.cloud.google.com/cloud-resource-manager> crea un projecte (al curs, sota l'organització XTEC).

2. A *APIs i serveis › Biblioteca*, activa **Google Sheets API** i **Google Drive API**.

   ![Activar API](assets/images/captures/06-google-activar-api.png)

3. *APIs i serveis › Credencials › Crear credencials › Compte de servei*.

   ![Compte de servei](assets/images/captures/06-google-compte-servei.png)

4. Obre el compte de servei: *Claus › Afegeix una clau › Crea una clau nova › JSON*. Guarda l'arxiu a `.secrets/google-service-account.json` del repositori `lliuraments`. Si l'organització bloqueja la creació de claus (política `iam.disableServiceAccountKeyCreation`), demana-ho a l'administrador o fes servir un projecte personal.
5. A Google Drive, **crea una carpeta** per al curs (per exemple, `IA curs`) i comparteix-la amb el correu del compte de servei com a **editor**. El correu té la forma `…@….iam.gserviceaccount.com` i és el camp `client_email` del JSON.

   <!-- TODO: captura del diàleg «Compartir» amb el compte de servei com a editor, amb el correu i les dades personals difuminats. -->

6. Copia l'**identificador de la carpeta**: és l'última part de la URL, `https://drive.google.com/drive/folders/`**`XXXXXXXX`**. El necessitaràs al prompt.
7. Dins de la carpeta, **crea tu** un full de càlcul buit que es digui `Lliuraments`. Un compte de servei no té espai propi a Drive: pot editar els documents de la carpeta compartida, però els documents els has de crear tu.

## 2. MCP de Google Sheets

L'MCP comunitari [`mcp-google-sheets`](https://github.com/xing5/mcp-google-sheets) ofereix 19 eines, que ocupen uns 13.000 tokens de context abans de començar a parlar. Amb `ENABLED_TOOLS` en deixem actives només quatre: llistar fulls, llegir i escriure.

> Google també té un MCP oficial per a Workspace, però ara mateix és una *Developer Preview* que funciona amb OAuth, no amb comptes de servei. Al curs fem servir `mcp-google-sheets`, que és més simple.

Executa aquest prompt a OpenCode dins del projecte (canvia `<ID_DE_LA_CARPETA>` per l'identificador del pas 6):
```text
Afegeix a l'opencode.json d'aquest projecte l'MCP comunitari de Google Sheets mcp-google-sheets (https://github.com/xing5/mcp-google-sheets) amb un compte de servei, seguint-ne la documentació. Arrenca'l amb uvx mcp-google-sheets@latest. Registra'l a mcp.servers amb la clau google-sheets.
Posa a environment:
- SERVICE_ACCOUNT_PATH: la ruta absoluta de .secrets/google-service-account.json (fes servir pwd per obtenir-la; l'MCP no accepta rutes relatives).
- DRIVE_FOLDER_ID: <ID_DE_LA_CARPETA>. És només l'identificador, no la URL sencera.
- ENABLED_TOOLS: get_sheet_data,update_cells,list_spreadsheets,list_sheets
Si opencode.json ja existeix, conserva'n la resta de configuració.
Afegeix a AGENTS.md (crea'l si no existeix) la secció # MCPs, si encara no hi és, i dins seu aquesta línia, exactament en anglès:
- Google Sheets MCP: edits spreadsheets in the shared Drive folder with the service account at .secrets/google-service-account.json. Do not create spreadsheets; the user creates them.
```

La ruta absoluta conté el nom de la teva carpeta d'usuari. No és cap secret, però vol dir que si mous o copies el projecte cal tornar a configurar l'MCP.

Escriu `/reload` a OpenCode i comprova amb `opencode mcp list` (al terminal) que `google-sheets` surt connectat. Després, executa aquest prompt a OpenCode dins del projecte:
```text
Fes servir l'MCP de Google Sheets amb el full "Lliuraments" de la carpeta compartida.
Llegeix data/lliuraments.json i escriu-hi una fila per alumne amb: nom, pràctiques lliurades dins del termini, lliurades tard i pendents.
La fila 1 és la capçalera: Alumne, Lliurades, Tard, Pendents. Els alumnes van a partir de la fila 2.
```

**Comprova-ho:** obre el full a Google Sheets, tria un alumne i compara els seus tres números amb `data/lliuraments.json`.

## Demostració: el full, al navegador integrat

> Demostració del professor. Cal l'aplicació d'escriptori d'OpenCode: l'OpenCode de terminal no té navegador integrat (veure [MCP de Playwright](05%20-%20MCPs.md#4-mcp-de-playwright), a la sessió 05).

El full «Lliuraments» que l'agent acaba d'omplir amb l'MCP també es pot obrir al navegador integrat, al costat de la conversa. No cal compte de servei ni cap clau: el professor hi inicia sessió amb el seu compte de Google, una vegada, i l'agent treballa sobre la pàgina que tots dos veuen.

Exemples del que s'hi pot demanar:

- «Quins alumnes tenen més d'una pràctica pendent?»
- «Ordena la taula per la columna Pendents, de més a menys.»
- «Afegeix una columna Observacions.»

| | MCP de Google Sheets | Navegador integrat |
|---|---|---|
| Què veu l'agent | Només la carpeta compartida amb el compte de servei | Tot el que hi ha a la teva sessió de Google |
| Què pot fer | Les quatre eines que hem activat | Tot el que pots fer tu amb el ratolí i el teclat |
| Sense ningú davant | Sí | No |

> ⚠️ **Privacitat.** El que l'agent llegeix a la pàgina s'envia al proveïdor del model. Un full de notes té dades d'alumnes: per a la demostració, dades inventades.

Amb l'MCP hi ha dos **permisos** que limiten l'agent: la carpeta compartida i les eines activades. Amb el navegador no n'hi ha cap: l'únic límit és el que li dius, i això és una **instrucció**. Quan una acció no es pot desfer, limita l'agent amb permisos, no només amb instruccions.

## 3. OAuth (Gmail)

Gmail necessita accedir com **a tu**, no com a compte de servei: cal OAuth (veure [Quan cal OAuth?](#quan-cal-oauth)).

> **Ampliació.** Els apartats [OAuth (Gmail)](#3-oauth-gmail), [MCP de Gmail](#4-mcp-de-gmail) i [Una comanda per a Gmail](#5-una-comanda-per-a-gmail) no es fan a classe. Fer-los amb el teu compte és opcional, i la T6 no els necessita.

> ⚠️ **Privacitat.** Quan l'agent llegeix o resumeix correus, el contingut s'envia al proveïdor del model. Si el compte de l'escola té correus amb dades d'alumnes o famílies, fes la pràctica amb un **compte personal o de proves**.

1. A *APIs i serveis › Biblioteca*, activa **Gmail API**.

   ![Gmail API](assets/images/captures/06-gmail-api.png)

2. *APIs i serveis › Credencials › Crear credencials › ID de client OAuth*. La primera vegada et demana configurar la pantalla de consentiment. Amb un compte de l'organització (XTEC) tria **Internal**. Amb un compte personal tria **External** i, a *Audience › Test users*, afegeix el teu correu (si no, l'autorització falla). En mode *Testing*, els tokens caduquen als **7 dies** i caldrà tornar a autoritzar.
3. Torna a *Crear credencials › ID de client OAuth › Aplicació d'escriptori*.

   ![Client OAuth](assets/images/captures/06-google-oauth-client.png)

4. Descarrega el JSON i guarda'l a `.secrets/google-client-secret.json` del repositori `lliuraments`.

## 4. MCP de Gmail

Fem servir [`@klodr/gmail-mcp`](https://github.com/klodr/gmail-mcp). L'autorització es fa **una vegada, al terminal**, i és en aquest moment que decidim què pot fer l'MCP. Amb `--scopes=gmail.readonly`, Google només li dona permís de lectura i l'MCP ni tan sols ofereix a l'agent les eines per enviar, moure o esborrar correus. Aquest és el límit real; el que diguem en un prompt només és una instrucció.

Al terminal, des de `lliuraments` (macOS i Linux):

```bash
export GMAIL_OAUTH_PATH="$PWD/.secrets/google-client-secret.json"
export GMAIL_CREDENTIALS_PATH="$PWD/.secrets/gmail-credentials.json"
npx -y @klodr/gmail-mcp auth --scopes=gmail.readonly
```

A Windows (PowerShell):

```powershell
$env:GMAIL_OAUTH_PATH = "$PWD\.secrets\google-client-secret.json"
$env:GMAIL_CREDENTIALS_PATH = "$PWD\.secrets\gmail-credentials.json"
npx -y @klodr/gmail-mcp auth --scopes=gmail.readonly
```

S'obre el navegador per autoritzar l'accés. Els tokens queden a `.secrets/gmail-credentials.json`, dins del projecte i ignorats pel `.gitignore`.

Executa aquest prompt a OpenCode dins del projecte:
```text
Afegeix a l'opencode.json d'aquest projecte l'MCP de Gmail @klodr/gmail-mcp (https://github.com/klodr/gmail-mcp), seguint-ne la documentació. Arrenca'l amb npx -y @klodr/gmail-mcp. Registra'l a mcp.servers amb la clau gmail.
Posa a environment les rutes absolutes (fes servir pwd; l'MCP no accepta rutes relatives):
- GMAIL_OAUTH_PATH: .secrets/google-client-secret.json
- GMAIL_CREDENTIALS_PATH: .secrets/gmail-credentials.json
No executis l'autorització: ja l'he feta al terminal. Conserva la resta de configuració d'opencode.json.
Afegeix a la secció # MCPs d'AGENTS.md aquesta línia, exactament en anglès:
- Gmail MCP: read-only access to my inbox (gmail.readonly scope). Never try to send, modify or delete emails.
```

Escriu `/reload` a OpenCode, comprova amb `opencode mcp list` que `gmail` surt connectat i executa aquest prompt a OpenCode dins del projecte:
```text
Fes servir l'MCP de Gmail per resumir els 10 correus més importants dels dos últims dies. Mostra'n l'assumpte.
```

**Comprova-ho:** demana-li que marqui un correu com a llegit. Ha de respondre que no té cap eina per fer-ho.

## 5. Una comanda per a Gmail

Crea l'arxiu `.agents/commands/gmail-important.md`. OpenCode només troba les comandes a `.opencode/`: si `lliuraments` encara no té l'enllaç `.opencode` → `.agents`, crea'l com a la sessió 02 (veure [Compartir l'arnès amb altres programes](02%20-%20Harness%20Engineering.md#9-compartir-larnès-amb-altres-programes-agents)).

```markdown
---
description: Show the 10 most important recent Gmail messages
agent: build
---
# /gmail-important — Top 10 most important Gmail messages

Use the Gmail MCP. It has read-only access.
Find the 10 most important recent emails in my inbox. Rank them, in this order, by:
1. Marked as important or starred.
2. Requiring an action, reply, decision or follow-up.
3. Sent by people rather than automated services.
4. More recent first.
Return only a numbered list with subject, sender and received date.
Do not modify, archive, mark as read, delete or reply to any email.
```

Escriu `/reload` perquè OpenCode carregui la comanda i executa `/gmail-important`.

> Fixa't que hi ha dos límits. L'última línia de la comanda és una **instrucció**: l'agent normalment la segueix, però un correu maliciós podria intentar convèncer-lo del contrari. El *scope* `gmail.readonly` és un **permís**: encara que l'agent ho intentés, no podria. Quan un MCP pot fer coses irreversibles, limita'l sempre amb permisos, no només amb instruccions.

## Tasca de la sessió · Projecte «Lliuraments» (T6)

L'enunciat de la T6 és a [enunciats/06 - Tasca T6.md](../enunciats/06%20-%20Tasca%20T6.md).

## Resum

- Tres maneres d'arribar a Google: compte de servei (un robot, per a documents compartits), OAuth (tu, amb un abast limitat) i el navegador (tu, amb tota la sessió).
- Les dues primeres passen per un MCP i serveixen per a automatismes; el navegador integrat, per treballar conversant, i només a l'aplicació d'escriptori.
- Les credencials de Google, sempre a `.secrets/` i al `.gitignore`. A la configuració, amb rutes absolutes.
- Els MCPs de cada projecte van al projecte; els que fas servir a tot arreu (GitHub, Playwright), globals.
- Activa només les eines que necessites: menys context i menys risc.
- Quan una acció no es pot desfer, limita l'agent amb permisos (la carpeta compartida, les eines activades, l'abast `gmail.readonly`), no només amb instruccions.
