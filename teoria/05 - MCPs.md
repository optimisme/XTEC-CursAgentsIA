# 05 · MCPs

> **Objectius de la sessió**
> - Entendre què és el *Model Context Protocol* i quan fer-lo servir en lloc d'una tool.
> - Instal·lar i fer servir MCPs públics: GitHub, Playwright i `computer-use` (control de l'escriptori).
> - Crear un MCP propi.
>
> Els MCPs de Google (Sheets i Gmail) són a la [sessió 06](06%20-%20Serveis%20de%20Google%20per%20a%20agents.md).

| Bloc | Temps |
|---|---|
| Explicació · què és MCP, i Playwright o el navegador integrat (veure [Què és MCP](#1-què-és-mcp) i [MCP de Playwright](#4-mcp-de-playwright)) | 10 min |
| Demostració del professor · MCP d'escriptori `computer-use`, amb l'exemple de la calculadora (veure [MCP d'escriptori: `computer-use`](#5-mcp-descriptori-computer-use)) | 10 min |
| Guiat · activitat al repositori nou `ia-05-mcp`, passos 0 a 5: token, MCPs globals, sis issues i una issue resolta amb Playwright (veure de [Token i instal·lació dels MCPs](#2-token-i-installació-dels-mcps) a [MCP de Playwright](#4-mcp-de-playwright)): el docent ho projecta i cada alumne ho fa alhora | 50 min |
| Activitat · tasca T5, cada alumne pel seu compte: una issue de principi a fi amb l'arnès, una captura i l'MCP propi `deliveries` | 55 min |
| **Total a classe** | **2 h 5 min** (20 min d'explicació i demostració, 50 min de treball guiat i 55 min d'activitat) |
| Fora de classe | Acabar la T5, si no ha donat temps: els passos 7 i 8 (l'MCP `deliveries`) són dos prompts. Opcional: el pas 6 i l'ampliació de Playwright de l'activitat guiada, i l'ampliació de la T5 |

Aquest tema es fa el mateix dia que el [tema 06](06%20-%20Serveis%20de%20Google%20per%20a%20agents.md): entre tots dos, 3 h.

> 📋 **Tots els prompts, a punt per copiar:** [`assets/prompts-05-mcp.md`](assets/prompts-05-mcp.md). Hi ha els de l'activitat guiada, amb el mateix número de pas que aquests apunts, i els de la demostració. Els de la T5 són al seu enunciat. Són en català, però demanen en **anglès** el codi, els noms de fitxers i funcions i el contingut dels fitxers que crea l'agent.

---

## 1. Què és MCP

Un **MCP** és un petit servidor que exposa eines seguint un protocol estàndard, de manera que **qualsevol agent** (Codex, Claude Code, OpenCode…) les pot descobrir i executar.

- La definició és independent de l'agent.
- Pot ser **local** (un procés a la nostra màquina) o **remot** (un servidor a internet).
- No és un `.md`: és un projecte (Node.js, Python, Java…) amb un `README.md` que n'explica l'ús.

```mermaid
flowchart LR
  A1[OpenCode] --> P((Protocol MCP))
  A2[Claude Code] --> P
  A3[Codex] --> P
  P --> M1[MCP GitHub]
  P --> M2[MCP Playwright]
  P --> M5[MCP computer-use]
  P --> M3[MCP Google Sheets<br/>sessió 06]
  P --> M4[MCP propi]
```

### Eina pròpia o MCP?

| | Eina pròpia (plugin a `.agents/plugins/`) | MCP |
|---|---|---|
| Mida | Script petit | Servidor |
| Portabilitat | Només OpenCode | Qualsevol agent |
| Ús | Tasca molt concreta (validar un JSON) | Servei complet (GitHub, BD, ERP) |

### Exemples

| MCP | Per a què |
|---|---|
| GitHub | Operar amb repositoris, issues, actions |
| Base de dades | Consultar una BD local o remota |
| Sistema intern | Operar amb un ERP d'empresa |
| API externa | Accés controlat a un servei remot |
| Documents | Consultar documents indexats (RAG, sessió 07) |
| Validació | Assegurar que les respostes segueixen un format |

Catàlegs: el registre oficial <https://registry.modelcontextprotocol.io/> i <https://mcpmarket.com/>. En aquesta sessió:

- **github**: l'agent opera amb GitHub com a plataforma (repositoris, issues, actions…).
- **playwright**: l'agent «veu» pàgines web en un navegador real, llegeix els logs i hi interactua.
- **computer-use**: l'agent controla aplicacions de l'escriptori amb captures, clics i teclat.

---

## 2. Token i instal·lació dels MCPs

> **Activitat guiada.** Els apartats [Token i instal·lació dels MCPs](#2-token-i-installació-dels-mcps), [MCP de GitHub: crear issues](#3-mcp-de-github-crear-issues) i [MCP de Playwright](#4-mcp-de-playwright) són una sola activitat, en sis passos (del 0 al 5) i un d'opcional (el 6): el docent la projecta i cada alumne la fa alhora al seu ordinador. Els prompts, amb el mateix número de pas, són a [`assets/prompts-05-mcp.md`](assets/prompts-05-mcp.md). En acabar, l'agent haurà obert sis issues a GitHub sobre una pàgina amb errors i n'haurà resolt una, comprovant-ho en un navegador real.

### Pas 0 · El repositori de l'activitat

Crea a GitHub un repositori nou i buit `ia-05-mcp`, clona'l i obre-hi OpenCode, com a les sessions anteriors:

```bash
git clone https://github.com/<usuari>/ia-05-mcp.git
cd ia-05-mcp
opencode
```

Copia [`assets/todo-app.html`](assets/todo-app.html), del repositori del curs, a `webs/todo-app.html` del repositori nou. És la pàgina de l'activitat: una llista de tasques amb sis errors posats a propòsit.

Executa aquest prompt a OpenCode dins del projecte:
```text
Crea un .gitignore per a aquest projecte que ignori .secrets/, keys.env, *.env, node_modules/ i .DS_Store. Després fes un commit amb el .gitignore i webs/todo-app.html amb el missatge "chore: add .gitignore and todo app" i fes push.
```

### Pas 1 · El token de GitHub

| Tipus | Prefix | Permisos | Quan |
|---|---|---|---|
| Classic | `ghp_…` | Per *scopes* generals, a tots els teus repositoris | **Al curs**: un sol token serveix per a tots els repositoris, també els de pràctiques que crearàs més endavant |
| Fine-grained | `github_pat_…` | Per repositori i per permís, molt personalitzables | En un projecte real: només els repositoris i els permisos que calen |

**Classic**: *Settings › Developer settings › Personal access tokens › Tokens (classic) › Generate new token (classic)*. Marca només els *scopes* `repo`, `workflow` i `read:org`. Així el mateix token serveix per a `lliuraments` i per als repositoris de les sessions següents, sense haver-lo de tocar cada vegada que en crees un.

> ⚠️ És un token de **proves**: qui el tingui pot llegir i modificar tots els teus repositoris, també els privats. Posa-hi una caducitat curta (per exemple, 30 dies), no el comparteixis mai i **revoca'l** en acabar el curs. En un projecte real, fes servir un token *fine-grained* amb *Only select repositories* i només els permisos que calguin.

![Token classic](assets/images/captures/05-github-token-classic.png)

**Fine-grained** (per a projectes reals): *Settings › Developer settings › Personal access tokens › Fine-grained tokens › Generate new token*. Tria els repositoris i els permisos un per un. És més segur, però cal afegir-hi cada repositori nou: per això al curs fem servir el *classic*.

![Token fine-grained](assets/images/captures/05-github-token-fine-grained.png)

Quan GitHub mostri el token, **copia'l i no l'enganxis enlloc**: ni a la conversa ni a cap fitxer. Tot el que s'escriu a la conversa viatja al servidor del model i queda a l'historial. Al pas següent, l'agent el desa des del porta-retalls amb una ordre de terminal, sense llegir-lo.

### Pas 2 · Els MCPs globals de GitHub i Playwright

Un sol prompt ho fa tot: desa el token, i afegeix els dos MCPs a la configuració d'OpenCode. No cal editar cap fitxer a mà; només cal saber on queda cada cosa.

| Què hi ha | macOS i Linux | Windows |
|---|---|---|
| MCPs de tots els projectes: `github` i `playwright` | `~/.config/opencode/opencode.json` | `$HOME\.config\opencode\opencode.json` |
| El token de GitHub | `~/.secrets/github_token` | `$HOME\.secrets\github_token` |
| MCPs d'un sol projecte: els propis o els arriscats | `opencode.json`, a l'arrel del projecte | `opencode.json`, a l'arrel del projecte |

GitHub i Playwright van a la configuració **global**: el mateix token serveix per a tots els repositoris i els farem servir en sessions posteriors. Així estan disponibles a tots els projectes, també a `lliuraments`, sense configurar-los cada vegada. OpenCode combina aquesta configuració amb l'`opencode.json` de cada projecte. En canvi, `computer-use` i `deliveries` van **al projecte**: el primer és arriscat i només el volem activar quan cal, i el segon és un MCP propi de cada repositori.

El token queda **fora de qualsevol projecte**: com que no és dins de cap repositori, no es pot pujar mai a GitHub per error. A la configuració tampoc no hi és: OpenCode substitueix `{file:ruta}` pel contingut de l'arxiu (`~/` és la carpeta de l'usuari).

Amb el token encara al porta-retalls, executa aquest prompt a OpenCode dins del projecte:
```text
Tinc un token de GitHub copiat al porta-retalls. Configura els MCPs de GitHub i de Playwright de manera global, sense llegir ni mostrar mai el token:
1. Crea la carpeta ~/.secrets si no existeix, amb permisos 700.
2. Desa el contingut del porta-retalls a ~/.secrets/github_token amb una sola ordre de terminal (pbpaste a macOS, Get-Clipboard a Windows, wl-paste o xclip a Linux), sense espais ni salts de línia, i posa-hi permisos 600. No obris, no llegeixis ni mostris mai el fitxer sencer ni el porta-retalls.
3. Comprova'l sense veure'l: mostra només els 4 primers caràcters (han de ser ghp_) i quants caràcters té.
4. Afegeix els dos MCPs a la configuració global d'OpenCode (~/.config/opencode/opencode.json, o opencode.jsonc si és el fitxer que hi ha), dins de "mcp" > "servers", i conserva'n la resta de configuració:
- github: "type": "remote", "url": "https://api.githubcopilot.com/mcp/" i la capçalera "Authorization": "Bearer {file:~/.secrets/github_token}"
- playwright: "type": "local", "command": ["npx", "-y", "@playwright/mcp@latest"]
No escriguis el token a cap fitxer de configuració.
5. Mostra'm la secció "mcp" del fitxer tal com ha quedat.
```

El fitxer global és fora del projecte: OpenCode et demanarà permís per escriure-hi. Accepta-ho. L'agent ha de mostrar `ghp_` i la mida del token, però mai el token.

A Linux cal una eina de porta-retalls: `sudo apt install wl-clipboard xclip`. Si l'agent no se'n surt, desa el token tu mateix al terminal, amb el token copiat, i torna a executar el prompt.

macOS:

```bash
mkdir -p ~/.secrets && chmod 700 ~/.secrets
pbpaste > ~/.secrets/github_token && chmod 600 ~/.secrets/github_token
```

Windows (PowerShell):

```powershell
New-Item -ItemType Directory -Force "$HOME\.secrets" | Out-Null
[IO.File]::WriteAllText("$HOME\.secrets\github_token", (Get-Clipboard).Trim())
```

Linux (amb X11, canvia `wl-paste -n` per `xclip -selection clipboard -o`):

```bash
mkdir -p ~/.secrets && chmod 700 ~/.secrets
wl-paste -n > ~/.secrets/github_token && chmod 600 ~/.secrets/github_token
```

No creïs el fitxer amb un editor: molts hi afegeixen un salt de línia final (o l'extensió `.txt`), i el token deixa de funcionar.

Això és el que l'agent escriu a la configuració global:

```json
"mcp": {
  "servers": {
    "github": {
      "type": "remote",
      "url": "https://api.githubcopilot.com/mcp/",
      "headers": {
        "Authorization": "Bearer {file:~/.secrets/github_token}"
      }
    },
    "playwright": {
      "type": "local",
      "command": ["npx", "-y", "@playwright/mcp@latest"]
    }
  }
}
```

> Aquest és el format d'OpenCode 2: els servidors van dins de `mcp.servers` i es connecten sols; per desactivar-ne un, `"disabled": true`. En molts exemples d'internet (format d'OpenCode 1) els trobaràs directament a `mcp` i amb `"enabled"`. OpenCode 2 encara els llegeix, però no barregis els dos formats en un mateix servidor.

**Comprova-ho:** escriu `/reload` a OpenCode i executa `opencode mcp list` al terminal: han de sortir `github` i `playwright` connectats. Sense el `/reload`, la llista encara no els mostra. Com que són globals, també sortiran si executes `opencode mcp list` des de qualsevol altra carpeta.

![MCPs disponibles](assets/images/captures/05-opencode-mcp-list.png)

### Pas 3 · Primera crida a l'MCP de GitHub

Executa aquest prompt a OpenCode dins del projecte:
```text
Fes servir l'MCP de GitHub per obtenir les metadades del repositori git al qual pertany aquesta carpeta.
```

L'MCP no sap quina és «aquesta carpeta»: l'agent primer llegeix el `remote` de git i després fa la crida a GitHub. Mira-ho a la conversa. El nom, la visibilitat i l'URL que respon han de ser els del teu repositori `ia-05-mcp`.

Els MCPs són globals, però l'agent d'aquest projecte ha de saber que els té i com es treballa aquí. Això va a `AGENTS.md`, que és sempre al context.

Executa aquest prompt a OpenCode dins del projecte:
```text
Crea l'AGENTS.md d'aquest projecte amb aquestes seccions, exactament en anglès:
# Project
- webs/todo-app.html is a to-do list page. The user serves it with `npx serve webs` at http://localhost:3000/todo-app.html. Never start a server yourself and never open file:// URLs.
# MCPs
- GitHub MCP: configured globally; use it to read, create and close the issues of this repository. The token is read from ~/.secrets/github_token. Never write the token in any file.
- Playwright MCP: available to inspect, debug and interact with the page in a real browser.
# Fixing an issue
1. Reproduce the bug with the Playwright MCP before touching the code.
2. Fix only that bug.
3. Reload the page and repeat the same test with Playwright.
4. Commit with a message in English ending in "Fixes #N", where N is the issue number, and push.
Després fes un commit de l'AGENTS.md amb el missatge "docs: add AGENTS.md" i fes push.
```

**Comprova-ho:** `AGENTS.md` té tres seccions (`# Project`, `# MCPs` i `# Fixing an issue`) i és a GitHub.

---

## 3. MCP de GitHub: crear issues

### Pas 4 · Sis issues

La pàgina de l'activitat ha de ser al repositori: `webs/todo-app.html`, dins de `ia-05-mcp`. Si no la vas copiar al pas 0, copia-hi ara [`assets/todo-app.html`](assets/todo-app.html), del repositori del curs, i fes-ne commit i push. Té sis errors posats a propòsit. No els arreglem encara: primer els apuntem a GitHub.

Executa aquest prompt a OpenCode dins del projecte:
```text
Fes servir l'MCP de GitHub per crear sis issues separades al repositori actual sobre la pàgina @webs/todo-app.html, una per cada bug d'aquesta llista.
Escriu títols i descripcions en català, amb els passos per reproduir-lo, el comportament actual i l'esperat.
No modifiquis el codi ni creïs cap pull request.
1. Les tasques desades no es recuperen en tornar a obrir la pàgina.
2. Els filtres «Pendents» i «Completades» mostren les tasques invertides.
3. En esborrar una tasca, desapareixen totes les altres.
4. El comptador de tasques pendents mostra un valor incorrecte.
5. Es poden afegir tasques buides tot i mostrar-se un avís.
6. El botó «Esborra completades» no funciona.
```

**Mira-ho a GitHub.** El resultat no és a la carpeta: és a GitHub. Obre el repositori `ia-05-mcp` al navegador, pestanya *Issues*: hi ha sis issues obertes. Les ha creat l'agent, però surten amb el teu usuari, perquè fa servir el teu token. Obre'n una i llegeix-la: té els passos per reproduir el bug, el comportament actual i l'esperat.

![Sis issues obertes a GitHub](assets/images/captures/05-github-issues-obertes.png)

El número de cada issue (`#1`, `#2`…) el posa GitHub i no té per què coincidir amb el de la llista del prompt.

---

## 4. MCP de Playwright

L'aplicació d'escriptori d'OpenCode té un navegador integrat, al costat de la conversa. L'OpenCode de terminal no en té. L'MCP de Playwright, en canvi, funciona a tot arreu: és un servidor a part, i qualsevol OpenCode el pot fer servir.

| | MCP de Playwright | Navegador integrat |
|---|---|---|
| On funciona | Terminal, aplicació d'escriptori i `opencode run` | Només a l'aplicació d'escriptori |
| On es veu | En una finestra a part, o sense finestra amb `--headless` | Al costat de la conversa |
| Per a què | Automatismes i proves que es repeteixen | Treballar mirant la pàgina amb l'agent |

Per a automatismes, Playwright: funciona sense ningú davant de la pantalla, per exemple amb `opencode run` dins d'un script. Per això el fem servir en aquesta sessió.

### Pas 5 · Una issue resolta i comprovada amb Playwright

Playwright controla un navegador, però **no engega cap servidor**: la pàgina l'ha de servir algú. Tampoc no obre URL `file://` (i els mòduls ES, `<script type="module">`, no funcionen des de `file://`). Cal servir la carpeta per HTTP. En un **altre terminal**, des de `ia-05-mcp`:

```bash
npx serve webs
```

Serveix al port 3000. Sense Node: `python3 -m http.server 3000 -d webs`. Deixa'l obert mentre treballes amb Playwright. El prompt ja diu a l'agent a quina adreça és la pàgina. La primera vegada, si Playwright respon que no troba el navegador, demana a l'agent que l'instal·li amb l'eina `browser_install` de l'MCP.

Executa aquest prompt a OpenCode dins del projecte:
```text
Resol el bug «En esborrar una tasca, desapareixen totes les altres» de @webs/todo-app.html. La pàgina està servida a http://localhost:3000/todo-app.html.
1. Abans de tocar el codi, reprodueix el bug amb l'MCP de Playwright: afegeix tres tasques, esborra'n una i mira quantes en queden.
2. Corregeix només aquest bug: no arreglis els altres ni canviïs res més.
3. Recarrega la pàgina i repeteix la mateixa prova amb Playwright: n'han de quedar dues. Desa una captura de pantalla a docs/captures/todo-fixed.png.
4. Fes servir l'MCP de GitHub per trobar el número de la issue d'aquest bug. Fes un commit de la correcció i de la captura amb un missatge en anglès acabat en "Fixes #N", on N és aquest número, i fes push.
5. Explica què fallava i quina línia has canviat.
```

L'agent fa el cicle sencer: reprodueix el bug en un navegador real, el corregeix, repeteix la mateixa prova i, quan passa, fa el commit. Revisar és llegir el codi; validar és fer-lo anar.

**Mira-ho a GitHub.** A la pestanya *Issues* › *Closed*, la issue resolta surt tancada. Ningú l'ha tancat a mà: GitHub la tanca sola quan arriba un commit amb `Fixes #N`.

![La issue, tancada](assets/images/captures/05-github-issue-tancada.png)

A *Code* › *Commits* hi ha el commit, amb el missatge acabat en `Fixes #N`. La captura de Playwright és al repositori, a `docs/captures/todo-fixed.png`.

![El commit que tanca la issue](assets/images/captures/05-github-commits.png)

### Pas 6 · Les altres issues, en bucle (opcional)

Queden cinc issues obertes. Amb `AGENTS.md` fet, el prompt pot ser curt: on és la pàgina, quins MCPs hi ha i com es resol una issue ja és escrit, i l'agent ho té sempre al context. És el treball autònom de la [sessió 03](03%20-%20ATD%20i%20treball%20aut%C3%B2nom.md), ara amb GitHub com a llista de tasques. Deixa el servidor del pas 5 engegat.

Executa aquest prompt a OpenCode dins del projecte:
```text
Fes servir l'MCP de GitHub per llistar les issues obertes d'aquest repositori. Resol-les una per una seguint AGENTS.md: un commit per issue. Si no pots comprovar una correcció amb Playwright, deixa la issue oberta, explica per què i passa a la següent.
```

L'agent llegeix les issues obertes i, per a cadascuna, repeteix el cicle del pas 5. Cada commit amb `Fixes #N` tanca la seva issue.

![Les sis issues, tancades](assets/images/captures/05-github-issues-tancades.png)

**Comprova-ho:** `git log` té un commit per issue i, a GitHub, les sis issues surten a *Closed*.

A la T5 faràs el mateix cicle al projecte `lliuraments`, però passant per l'arnès: la issue es converteix en una tasca i la fa `/next-task`.

### Ampliació · Playwright i les sessions iniciades

> Fora de l'activitat guiada.

L'MCP de Playwright **desa el perfil del navegador**: les galetes, el `localStorage` i les sessions iniciades es mantenen entre execucions. Per defecte hi ha un perfil per a cada carpeta de projecte.

| Opció de l'MCP | Què fa | Quan |
|---|---|---|
| Cap (per defecte) | Desa un perfil per a cada carpeta de projecte | Sessions iniciades en un projecte |
| `--user-data-dir <carpeta>` | Desa el perfil a la carpeta que triïs | La mateixa sessió a tots els projectes |
| `--isolated` | Perfil net a cada execució: no desa res | Proves que han de començar de zero |

**Per iniciar sessió en un lloc web**, demana a l'agent que obri la pàgina i inicia-hi sessió **tu**, a la finestra de Playwright. La propera vegada ja hi seràs. No donis mai l'usuari i la contrasenya al prompt: viatgen al servidor del model i queden a l'historial. És la mateixa idea que amb el token: l'agent fa servir la sessió sense veure la credencial.

Un perfil que recorda també recorda les dades de les proves: si una prova ha de començar de zero, fes servir `--isolated`.

Per tenir un perfil propi, compartit per tots els projectes, s'afegeix un segon servidor sense tocar el primer:

Executa aquest prompt a OpenCode dins del projecte:
```text
Afegeix a la configuració global d'OpenCode un segon MCP de Playwright que es digui playwright-session: igual que playwright, però amb l'opció --user-data-dir i la ruta absoluta de la carpeta .cache/playwright-session de la meva carpeta d'usuari. No toquis l'MCP playwright ni la resta de la configuració.
```

Escriu `/reload` a OpenCode i comprova amb `opencode mcp list` que surten `playwright` i `playwright-session`. Als prompts, tria'l pel nom: «Fes servir l'MCP playwright-session per obrir…».

---

## 5. MCP d'escriptori: `computer-use`

Playwright controla **un navegador**. [`computer-use-mcp`](https://github.com/zavora-ai/computer-use-mcp) va un pas més enllà: deixa que l'agent controli **l'escriptori** (macOS, Windows i Linux). Pot veure la pantalla amb captures, llegir la interfície de les aplicacions, fer clic, escriure, fer servir menús i dreceres, i gestionar finestres.

| | Playwright | `computer-use` |
|---|---|---|
| Què controla | Una pàgina web en un navegador | Qualsevol aplicació de l'escriptori |
| Com «veu» | El DOM i l'arbre d'accessibilitat de la pàgina | Accessibilitat del sistema, captures de pantalla i OCR |
| Quan | Provar webs | Apps sense API ni web (escriptori, programes antics) |
| Risc | Baix: només el navegador | **Alt**: fa el mateix que tu amb el ratolí i el teclat |

> ⚠️ **No és un entorn aïllat.** Per defecte és permissiu: pot executar scripts del sistema i llegir o escriure qualsevol fitxer al qual tinguis accés. Fes-lo servir només per a l'exercici, amb una llista d'aplicacions permeses, i **desactiva'l** quan acabis. Mentre treballa, no toquis el ratolí ni el teclat. La combinació `ctrl+alt+escape` l'atura. Per desactivar-lo des d'OpenCode, escriu `/mcps` i desactiva `computer-use`.

> **A classe** aquest apartat és una demostració del professor. Fer-lo al teu ordinador és opcional: els permisos canvien a cada sistema operatiu i la T5 no el necessita.

### Requisits i permisos

A tots els sistemes cal **Node.js 20 o superior** i una **sessió d'escriptori oberta**: no funciona per SSH ni en un servidor sense pantalla. L'eina `doctor` de l'MCP diu què falta en cada cas.

#### macOS 14 o superior

Els permisos es donen a *Configuració del Sistema › Privacitat i seguretat*, a l'**aplicació des d'on executes OpenCode** (Terminal, iTerm, VS Code…), no a `node`. Després de donar-los, tanca i torna a obrir aquesta aplicació.

| Permís | Per a què | Cal? |
|---|---|---|
| **Accessibilitat** (a macOS 27, *Control del dispositiu i accés a les dades*) | Fer clic, escriure i llegir els controls de les finestres. Sense aquest permís, les eines d'entrada fallen amb `accessibility_permission_denied` | **Sí** |
| **Gravació de pantalla** | Fer captures de pantalla i llegir-ne el text (OCR) | **Sí** |
| **Monitoratge de l'entrada** | Detectar que tu estàs fent servir el ratolí o el teclat i aturar-se | Recomanat |
| **Automatització** | Controlar una aplicació amb scripts. macOS el demana la primera vegada, per a cada aplicació | Quan el demani |

També cal tenir les eines de línia de comandes de Xcode (`xcode-select --install`): l'MCP compila un petit programa auxiliar el primer cop que s'executa.

#### Windows

No hi ha permisos per activar: n'hi ha prou amb una **sessió iniciada** a l'escriptori. L'única limitació són les finestres **elevades** (les que s'obren com a administrador, com l'Editor del Registre) i les pantalles protegides de control de comptes (UAC): un procés normal no les pot controlar. Si cal controlar-ne alguna, OpenCode també s'ha d'executar com a administrador. A la pràctica no cal: la calculadora no és elevada.

#### Linux

Depèn del tipus de sessió (X11 o Wayland). Els paquets són per a Ubuntu i Debian.

| Sessió | Què cal |
|---|---|
| **X11** (Ubuntu: «Ubuntu on Xorg» a la pantalla d'inici) | Les eines que fa servir l'MCP: `sudo apt install xdotool wmctrl xclip scrot imagemagick` |
| **Wayland a GNOME 46+ o KDE Plasma 6.1+** | La primera vegada, l'escriptori demana permís per al **control remot** i per a les **captures de pantalla**: accepta i la decisió es recorda. Cal `python3-gi` |
| **Altres Wayland** (sway, Hyprland) | `ydotool` i `wl-clipboard` (i `grim` per a les captures). El servei `ydotoold` ha de tenir accés a `/dev/uinput`, normalment afegint l'usuari al grup `input` |

A tots els casos, per llegir els controls de les finestres cal **AT-SPI**: `sudo apt install python3-gi gir1.2-atspi-2.0`.

### Configuració

S'afegeix com els altres MCPs locals, dins de `mcp.servers`. Amb `environment` li passem les opcions de seguretat: `COMPUTER_USE_ALLOWED_APPS` limita les aplicacions que pot controlar i `COMPUTER_USE_FS_ROOTS` limita els fitxers a la carpeta del projecte.

```json
"computer-use": {
  "type": "local",
  "command": ["npx", "-y", "@zavora-ai/computer-use-mcp"],
  "disabled": false,
  "environment": {
    "COMPUTER_USE_ALLOWED_APPS": "Calculator",
    "COMPUTER_USE_FS_ROOTS": "."
  }
}
```

El nom de l'aplicació depèn del sistema: `Calculator` a macOS i Windows (amb l'idioma en català pot ser `Calculadora`), `gnome-calculator` a Linux. Si dubtes, l'eina `discover_applications` de l'MCP et diu el nom exacte.

Executa aquest prompt a OpenCode dins del projecte:
```text
Afegeix a l'opencode.json d'aquest projecte l'MCP computer-use, seguint https://github.com/zavora-ai/computer-use-mcp:
- MCP local a mcp.servers amb l'ordre ["npx", "-y", "@zavora-ai/computer-use-mcp"] i "disabled": false.
- A "environment", COMPUTER_USE_ALLOWED_APPS amb només la calculadora d'aquest sistema operatiu i COMPUTER_USE_FS_ROOTS amb ".".
- No toquis els altres MCPs.
Afegeix a la secció # MCPs d'AGENTS.md aquesta línia, exactament en anglès:
- computer-use MCP: desktop control, only for the apps listed in COMPUTER_USE_ALLOWED_APPS. Disable it ("disabled": true) when not in use.
```

Escriu `/reload` a OpenCode i comprova amb `opencode mcp list` que `computer-use` surt connectat. Després, comprova que té els permisos que necessita:

```text
Fes servir l'eina doctor de l'MCP computer-use i explica'm quins permisos o dependències falten en aquest ordinador i com activar-los.
```

### Exemple: la calculadora

```text
Fes servir l'MCP computer-use per obrir la calculadora del sistema.
Abans de cada clic, assegura't que la calculadora és la finestra activa i que és per damunt de les altres; si no ho és, activa-la i torna-ho a comprovar.
Calcula 128 × 37 fent clic als botons, no amb el teclat. Abans de fer clic per coordenades, mira a la descripció de l'eina si espera coordenades de pantalla o relatives a la finestra. Si les has tret d'una captura de la finestra i l'eina en vol de pantalla, suma-hi la posició de la finestra. Si pots, fes clic als botons pel seu nom (accessibilitat) en lloc de per coordenades.
Fes una captura del resultat, llegeix el número que mostra i comprova que és correcte. Després tanca la calculadora.
```

Mira què fa l'agent a la conversa: primer busca l'aplicació, després llegeix la interfície (o fa una captura), fa clic als botons i torna a mirar la pantalla per comprovar el resultat. És el mateix bucle pensar → actuar → observar de la sessió 01, ara amb la pantalla com a observació.

El prompt insisteix en dues coses perquè són els errors més habituals:

- **La finestra activa.** Un clic per coordenades cau sobre el que hi hagi en aquell punt de la pantalla. Si una altra finestra (el terminal, el navegador) tapa la calculadora, el clic va a parar a aquella finestra.
- **El tipus de coordenades.** Algunes eines treballen amb coordenades de **pantalla** i d'altres amb coordenades **relatives a la finestra** (o a la captura). Si l'agent barreja els dos sistemes, el clic surt desplaçat i prem un altre botó, o cap. A més, en pantalles Retina o amb escalat, els píxels de la captura no sempre coincideixen amb els de la pantalla.

**Comprova-ho:** el resultat és 4736. Prova també de demanar-li que obri una aplicació que no és a la llista (per exemple, el navegador): ha de respondre que no té permís.

Quan acabis, posa `"disabled": true` a `computer-use` a `opencode.json` i escriu `/reload` a OpenCode. Desactivat, no ocupa context ni pot fer res.

---

## 6. Crear un MCP propi: `deliveries`

**El problema.** Les dades del projecte «Lliuraments» són a `data/lliuraments.json`. Si demanes a l'agent «apunta que la Clara ha lliurat la pràctica 2», obre el fitxer i l'edita a mà. Es pot equivocar: un alumne que no existeix, una data impossible, un lliurament repetit. I ningú ho comprova.

**La solució: eines pròpies.** Un MCP propi és un programa petit que ofereix eines a l'agent. L'agent ja no toca el fitxer: demana a l'eina que ho faci, i l'eina ho comprova abans de desar. `deliveries` en té tres:

| Eina | Què fa | Què comprova |
|---|---|---|
| `list_pending` | Diu quines pràctiques té pendents cada alumne, o els d'un grup | — |
| `add_delivery` | Apunta un lliurament | Que l'alumne i la pràctica existeixen, que la data és real i que no està repetit |
| `remove_delivery` | Esborra un lliurament | Que el lliurament existeix |

Si alguna comprovació falla, l'eina no desa res i torna un error que diu què falla. L'agent el llegeix i ho corregeix, o t'ho explica.

És el mateix que fan els MCP de GitHub i de Playwright, però sobre les teves dades. A la [sessió 06](06%20-%20Serveis%20de%20Google%20per%20a%20agents.md) ho tornarem a veure amb un full de càlcul de Google.

**A la T5.** El servidor es crea amb un sol prompt (pas 7 de l'[enunciat de la T5](../enunciats/05%20-%20Tasca%20T5.md)), al projecte `lliuraments`. No cal escriure'n el codi: el prompt ja diu quines eines té, què comprova cadascuna i com es prova. Queda en aquesta carpeta, registrat a l'`opencode.json` del projecte:

```text
.agents/mcp/deliveries/
├── server.js          el servidor i les tres eines
├── server.test.js     les proves de la lògica
├── package.json
└── README.md          què fa, quines eines té i com es prova
```

Després de crear-lo, escriu `/reload` a OpenCode i comprova amb `opencode mcp list` que `deliveries` surt connectat.

Per provar-lo (pas 8 de l'enunciat), l'agent consulta els pendents, apunta un lliurament, comprova que ja no surt com a pendent, prova una data impossible (`2026-13-45`, que torna un error) i esborra el lliurament de prova. Tot sense obrir `data/lliuraments.json`.

Altres idees de MCP propi: `safe-edit` (edicions controlades i verificables), `sqlite-browser` (consultes segures a SQLite), `spreadsheet-reader` (llegir fulls de càlcul amb una interfície estable).

## Tasca de la sessió · Projecte «Lliuraments» (T5)

L'enunciat de la T5 és a [enunciats/05 - Tasca T5.md](../enunciats/05%20-%20Tasca%20T5.md).

## Resum

- Un MCP és un servidor d'eines estàndard, reutilitzable entre agents.
- Les credencials sempre a `.secrets/` (el token de GitHub, a `~/.secrets/`); mai a `opencode.json`.
- Un token no s'enganxa mai a la conversa: l'agent el desa des del porta-retalls sense llegir-lo.
- Els MCPs que fas servir a tots els projectes, globals; els específics o arriscats, al projecte.
- Documenta els MCPs a `AGENTS.md` perquè l'agent sàpiga quan fer-los servir.
- Playwright necessita la web servida per HTTP, no `file://`.
- Playwright funciona també al terminal i sense ningú davant; el navegador integrat, només a l'aplicació d'escriptori.
- `computer-use` controla tot l'escriptori: limita'l a les apps necessàries i desactiva'l quan no el facis servir.
- Un MCP propi dona a l'agent eines sobre les teves dades, que comproven abans de desar.
