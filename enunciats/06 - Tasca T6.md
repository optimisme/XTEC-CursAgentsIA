# T6 · Projecte «Lliuraments»

> Enunciat de la tasca de la sessió 06. La teoria i la pràctica són a [06 - Serveis de Google per a agents](../teoria/06%20-%20Serveis%20de%20Google%20per%20a%20agents.md): els enllaços «veure …» d'aquest enunciat porten a l'apartat corresponent d'aquests apunts.

**Objectiu:** que l'agent publiqui el resum per alumne en un full de càlcul.

**Temps:** 35 min a classe, comptant-hi la configuració del compte de servei. Si portes fets de casa els passos de la consola de Google (veure [Compte de servei (Sheets i Drive)](../teoria/06%20-%20Serveis%20de%20Google%20per%20a%20agents.md#1-compte-de-servei-sheets-i-drive)), hi arribes amb marge; si no, la pots acabar fora de classe.

La T6 **és el resultat de la pràctica** de Google Sheets (veure [Compte de servei (Sheets i Drive)](../teoria/06%20-%20Serveis%20de%20Google%20per%20a%20agents.md#1-compte-de-servei-sheets-i-drive) i [MCP de Google Sheets](../teoria/06%20-%20Serveis%20de%20Google%20per%20a%20agents.md#2-mcp-de-google-sheets)): com que l'has fet al repositori `lliuraments`, no hi ha feina a part.

1. Comprova que el full «Lliuraments» té una fila per alumne i que els números són correctes.
2. Comparteix el full amb el professor (només lectura).
3. **Actualitza `AGENTS.md`.** Cada tasca que afegeix una peça al projecte l'ha de deixar documentada, perquè `AGENTS.md` és sempre al context dels agents. Amb OpenCode obert a l'arrel del projecte `lliuraments`, executa aquest prompt:

   ```text
   Revisa AGENTS.md comparant-lo amb l'estat actual del projecte (carpetes, arnès de .agents/, opencode.json i package.json, inclosos els arxius nous que encara no són a git) i actualitza'l perquè reflecteixi el que hem afegit en aquesta tasca. Canvia només el que ja no sigui cert o hi falti; no reescriguis la resta. Escriu-lo en anglès.
   ```

   Comprova que hi surt l'MCP de Google Sheets a la secció `# MCPs` i quin full fa servir el projecte.

4. Demana a l'agent el commit, l'etiqueta `t6` i el push (veure [Git sense comandes](../teoria/01%20-%20Agents%20IA%20i%20OpenCode.md#17-git-sense-comandes)). Comprova abans amb `git status` que `.secrets/` no hi apareix, i amb `git check-ignore -v .secrets/google-service-account.json` que el `.gitignore` la ignora: la clau del compte de servei no es puja mai.

**Lliurable:** enllaç al full i enllaç a l'etiqueta `t6` de `lliuraments`, amb l'MCP de Google Sheets a `opencode.json` i la seva línia a la secció `# MCPs` d'`AGENTS.md`, i `AGENTS.md` actualitzat.

**Ampliació (opcional):**

- Crea un segon full, «Notes», i demana a l'agent dades d'exemple per a 5 alumnes amb les notes «Ex, Pr1, Pr2, Obs», els pesos a la fila 2 (40%, 20%, 20%, 20%) i una columna «Total» amb la mitjana ponderada calculada amb una **fórmula** del full.
- Posa les regles del full a `AGENTS.md`: quines columnes té, que no s'esborren files i que es pregunta abans de sobreescriure una cel·la amb dades. Serveixen igual per a l'MCP que per al navegador integrat.
- Fes la part de Gmail amb OAuth (veure de [OAuth (Gmail)](../teoria/06%20-%20Serveis%20de%20Google%20per%20a%20agents.md#3-oauth-gmail) a [Una comanda per a Gmail](../teoria/06%20-%20Serveis%20de%20Google%20per%20a%20agents.md#5-una-comanda-per-a-gmail)).
