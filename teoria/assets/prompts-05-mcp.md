# Prompts · Sessió 05 · MCPs

Prompts de [05 - MCPs](../05%20-%20MCPs.md), en ordre i preparats per copiar i enganxar.

**Com fer-los servir**

- Els blocs `text` van a **OpenCode**, obert dins la carpeta del repositori (`ia-05-mcp` per a l'activitat guiada, `lliuraments` per a la tasca). Els blocs `bash` i `powershell` van al **terminal**.
- Enganxa **un prompt cada vegada**, en ordre, i fes la comprovació abans de passar al següent.
- Els prompts són en català, però demanen en **anglès** el codi, els noms de fitxers i funcions i el contingut dels fitxers que es creen. Els noms que ja surten als prompts (`add_delivery`, `opencode.json`, `"type"`…) no es tradueixen.
- Després de canviar `opencode.json`, els agents o el codi d'un MCP, escriu `/reload` a OpenCode. Sortir i tornar a entrar no n'hi ha prou: el servidor d'OpenCode continua en marxa.

---

## Activitat guiada · Repositori `ia-05-mcp`

Es fa amb el docent: ell ho projecta i cada alumne ho fa alhora al seu ordinador. En acabar, l'agent haurà obert sis issues sobre una pàgina amb errors i n'haurà resolt una, comprovant-ho en un navegador real.

### Pas 0 · Repositori nou i pàgina trencada

Crea a GitHub un repositori nou i buit `ia-05-mcp`, clona'l i obre-hi OpenCode, com a les sessions anteriors.

```bash
git clone https://github.com/<usuari>/ia-05-mcp.git
cd ia-05-mcp
opencode
```

Copia `teoria/assets/todo-app.html`, del repositori del curs, a `webs/todo-app.html` del repositori nou: és una llista de tasques amb sis errors posats a propòsit.

El `.gitignore` de la sessió 01 i el primer commit:

```text
Crea un .gitignore per a aquest projecte que ignori .secrets/, keys.env, *.env, node_modules/ i .DS_Store. Després fes un commit amb el .gitignore i webs/todo-app.html amb el missatge "chore: add .gitignore and todo app" i fes push.
```

### Pas 1 · El token de GitHub

Crea un token *classic* a GitHub amb els *scopes* `repo`, `workflow` i `read:org` (veure [Token i instal·lació dels MCPs](../05%20-%20MCPs.md#2-token-i-installació-dels-mcps)) i **copia'l**. No l'enganxis enlloc: ni a la conversa ni a cap fitxer. L'agent el desarà des del porta-retalls sense llegir-lo.

A Linux cal una eina de porta-retalls: `sudo apt install wl-clipboard xclip`.

### Pas 2 · MCPs globals de GitHub i Playwright

Amb el token encara al porta-retalls:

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

OpenCode et demanarà permís per escriure fora del projecte: accepta-ho.

L'agent tria l'ordre segons el sistema operatiu. Si no se'n surt, desa el token tu mateix al terminal, amb el token copiat, i torna a executar el prompt.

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

**Comprova-ho:** l'agent ha mostrat `ghp_` i la mida, però no el token. Escriu `/reload` a OpenCode i executa `opencode mcp list` al terminal: `github` i `playwright` connectats.

### Pas 3 · Primera crida a l'MCP de GitHub i `AGENTS.md`

```text
Fes servir l'MCP de GitHub per obtenir les metadades del repositori git al qual pertany aquesta carpeta.
```

L'MCP no sap quina és «aquesta carpeta»: l'agent primer llegeix el `remote` de git i després fa la crida a GitHub. Mira-ho a la conversa.

**Comprova-ho:** el nom, la visibilitat i l'URL que respon són els del teu repositori `ia-05-mcp`.

Els MCPs són globals, però l'agent d'aquest projecte ha de saber que els té i com es treballa aquí. Això va a `AGENTS.md`, que és sempre al context:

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

### Pas 4 · Sis issues

La pàgina ha de ser al repositori: `webs/todo-app.html`, dins de `ia-05-mcp`. Si no la vas copiar al pas 0, copia-hi ara `teoria/assets/todo-app.html`, del repositori del curs, i fes-ne commit i push.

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

**Comprova-ho:** obre el repositori a GitHub, pestanya *Issues*: hi ha sis issues obertes. Obre'n una i llegeix-la. El número de cada issue (`#1`, `#2`…) no té per què coincidir amb el de la llista.

### Pas 5 · Una issue resolta i comprovada amb Playwright

Playwright controla un navegador, però no serveix la pàgina, i no obre `file://`: el servidor l'engegues tu. En un **altre terminal**, des de `ia-05-mcp`, i deixa'l obert (port 3000; sense Node, `python3 -m http.server 3000 -d webs`):

```bash
npx serve webs
```

```text
Resol el bug «En esborrar una tasca, desapareixen totes les altres» de @webs/todo-app.html. La pàgina està servida a http://localhost:3000/todo-app.html.
1. Abans de tocar el codi, reprodueix el bug amb l'MCP de Playwright: afegeix tres tasques, esborra'n una i mira quantes en queden.
2. Corregeix només aquest bug: no arreglis els altres ni canviïs res més.
3. Recarrega la pàgina i repeteix la mateixa prova amb Playwright: n'han de quedar dues. Desa una captura de pantalla a docs/captures/todo-fixed.png.
4. Fes servir l'MCP de GitHub per trobar el número de la issue d'aquest bug. Fes un commit de la correcció i de la captura amb un missatge en anglès acabat en "Fixes #N", on N és aquest número, i fes push.
5. Explica què fallava i quina línia has canviat.
```

**Comprova-ho:** `docs/captures/todo-fixed.png` mostra dues tasques. A GitHub, pestanya *Issues* › *Closed*: la issue surt tancada i enllaçada al commit; a *Commits*, el missatge acaba en `Fixes #N`. Si Playwright diu que no troba el navegador, demana a l'agent que l'instal·li amb l'eina `browser_install` de l'MCP.

### Pas 6 · Les altres issues, en bucle (opcional)

Queden cinc issues obertes. Amb `AGENTS.md` fet, el prompt pot ser curt: el com ja és escrit. Deixa el servidor del pas 5 engegat.

```text
Fes servir l'MCP de GitHub per llistar les issues obertes d'aquest repositori. Resol-les una per una seguint AGENTS.md: un commit per issue. Si no pots comprovar una correcció amb Playwright, deixa la issue oberta, explica per què i passa a la següent.
```

**Comprova-ho:** `git log` té un commit per issue, cadascun acabat en `Fixes #N`. A GitHub, pestanya *Issues* › *Closed*: les sis issues surten tancades.

---

## Ampliació · Playwright amb la sessió iniciada

Fora de l'activitat guiada: és per a qui vulgui que l'agent entri a un lloc web on cal estar identificat.

L'MCP de Playwright **desa el perfil del navegador**: les galetes, el `localStorage` i les sessions iniciades es mantenen entre execucions. Per defecte hi ha un perfil per a cada carpeta de projecte.

| Opció de l'MCP | Què fa | Quan |
|---|---|---|
| Cap (per defecte) | Desa un perfil per a cada carpeta de projecte | Sessions iniciades en un projecte |
| `--user-data-dir <carpeta>` | Desa el perfil a la carpeta que triïs | La mateixa sessió a tots els projectes |
| `--isolated` | Perfil net a cada execució: no desa res | Proves que han de començar de zero |

**Per iniciar sessió en un lloc web**, demana a l'agent que obri la pàgina i inicia-hi sessió **tu**, a la finestra de Playwright. La propera vegada ja hi seràs. No donis mai l'usuari i la contrasenya al prompt: viatgen al servidor del model i queden a l'historial. És la mateixa idea que amb el token: l'agent fa servir la sessió sense veure la credencial.

Un perfil que recorda també recorda les dades de les proves: si una prova ha de començar de zero, fes servir `--isolated`.

Per tenir un perfil propi, compartit per tots els projectes, s'afegeix un segon servidor sense tocar el primer:

```text
Afegeix a la configuració global d'OpenCode un segon MCP de Playwright que es digui playwright-session: igual que playwright, però amb l'opció --user-data-dir i la ruta absoluta de la carpeta .cache/playwright-session de la meva carpeta d'usuari. No toquis l'MCP playwright ni la resta de la configuració.
```

**Comprova-ho:** escriu `/reload` a OpenCode; `opencode mcp list` mostra `playwright` i `playwright-session` connectats. Demana a l'agent «Fes servir l'MCP playwright-session per obrir…»: el que facis en aquell navegador hi serà la propera vegada, des de qualsevol projecte.

---

## Demostració del docent · `computer-use`

El pas 7 el fa el docent; els alumnes miren.

### Pas 7 · MCP d'escriptori `computer-use`

Abans, revisa els permisos del teu sistema (veure [MCP d'escriptori: `computer-use`](../05%20-%20MCPs.md#5-mcp-descriptori-computer-use), «Requisits i permisos»). A macOS, dona permís d'**Accessibilitat** i de **Gravació de pantalla** (i, si vols, de **Monitoratge de l'entrada**) a l'aplicació des d'on executes OpenCode. A Linux, instal·la les eines de la teva sessió (X11 o Wayland) i AT-SPI. A Windows no cal res més. No toquis el ratolí ni el teclat mentre treballa; `ctrl+alt+escape` l'atura.

```text
Afegeix a l'opencode.json d'aquest projecte l'MCP computer-use, seguint https://github.com/zavora-ai/computer-use-mcp:
- MCP local a mcp.servers amb l'ordre ["npx", "-y", "@zavora-ai/computer-use-mcp"] i "disabled": false.
- A "environment", COMPUTER_USE_ALLOWED_APPS amb només la calculadora d'aquest sistema operatiu i COMPUTER_USE_FS_ROOTS amb ".".
- No toquis els altres MCPs.
Afegeix a la secció # MCPs d'AGENTS.md aquesta línia, exactament en anglès:
- computer-use MCP: desktop control, only for the apps listed in COMPUTER_USE_ALLOWED_APPS. Disable it ("disabled": true) when not in use.
```

**Comprova-ho:** escriu `/reload` a OpenCode; `opencode mcp list` mostra `computer-use` connectat.

```text
Fes servir l'eina doctor de l'MCP computer-use i explica'm quins permisos o dependències falten en aquest ordinador i com activar-los.
```

```text
Fes servir l'MCP computer-use per obrir la calculadora del sistema.
Abans de cada clic, assegura't que la calculadora és la finestra activa i que és per damunt de les altres; si no ho és, activa-la i torna-ho a comprovar.
Calcula 128 × 37 fent clic als botons, no amb el teclat. Abans de fer clic per coordenades, mira a la descripció de l'eina si espera coordenades de pantalla o relatives a la finestra. Si les has tret d'una captura de la finestra i l'eina en vol de pantalla, suma-hi la posició de la finestra. Si pots, fes clic als botons pel seu nom (accessibilitat) en lloc de per coordenades.
Fes una captura del resultat, llegeix el número que mostra i comprova que és correcte. Després tanca la calculadora.
```

**Comprova-ho:** el resultat és 4736. Demana-li que obri el navegador: ha de dir que no té permís. Quan acabis, posa `"disabled": true` a `computer-use` i escriu `/reload` a OpenCode.

---

# Tasca T5 · Projecte «Lliuraments»

La T5 és la pràctica de la sessió: una issue de principi a fi (creada, implementada amb `/next-task` i tancada), una captura amb Playwright i l'MCP propi `deliveries`, tot al repositori `lliuraments`. Tots els prompts són a l'enunciat, en ordre i a punt per copiar.

👉 [enunciats/05 - Tasca T5.md](../../enunciats/05%20-%20Tasca%20T5.md)
