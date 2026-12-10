[Read in English](README.md) · [Leer en español](README-es.md)

# software-agent-skills

Agentes de software construídos com skills reutilizáveis. O primeiro, `prompt-architect`, é de engenharia de prompts; nas próximas versões chegarão mais agentes para o desenvolvimento de software.

- **Agentes:** Papéis que conversam com você, decidem o próximo passo e chamam as skills. Funcionam no Claude Code, Codex, Cursor, Gemini CLI, GitHub Copilot e OpenCode.
- **Skills:** Seguem o formato Agent Skills (`SKILL.md`), então também funcionam sozinhas no Codex, Cursor, Gemini CLI e em outras ferramentas de IA que o suportam. São distribuídas pelo [skills.sh](https://skills.sh).

## Requisitos

- [Node.js](https://nodejs.org) 22.20 ou superior, para o `npx`: a CLI de skills funciona com ele.
- Uma ferramenta de IA compatível com Agent Skills: Claude Code, Codex, Cursor, Gemini CLI, GitHub Copilot ou OpenCode para os agentes, e qualquer uma compatível para as skills.

## Início rápido

```bash
npx skills@latest add martinprodeveloper/software-agent-skills --skill '*'
```

Depois:

1. Abra a sua ferramenta de IA e execute o instalador: `/software-agent-skills` no Claude Code, Cursor e GitHub Copilot, `$software-agent-skills` no Codex, ou peça pelo nome no Gemini CLI e OpenCode.
2. Chame o `prompt-architect` com a sua ideia, na mesma sessão. No Claude Code, escreva `@prompt-architect` e a sua ideia; para outras ferramentas, veja [Chamar um agente](#chamar-um-agente).
3. No Claude Code você também pode usá-lo como a sessão inteira: digite `/exit`, depois `claude --agent prompt-architect`, e escreva a sua ideia.

## Agentes

| Agente | Descrição | Skills que usa | Iniciar |
| --- | --- | --- | --- |
| `prompt-architect` | Transforma uma ideia em um prompt em inglês, estruturado e autoauditado (prompt único, cadeia de prompts ou prompt mestre), pronto para a sua aprovação. | `prompt-draft-structure`, `prompt-audit-quality`, `check-markdown-lint`, `distill-references` | Veja [Chamar um agente](#chamar-um-agente) |

### Chamar um agente

Os agentes funcionam no Claude Code, Codex, Cursor, Gemini CLI, GitHub Copilot e OpenCode. O instalador copia cada um no formato próprio da sua ferramenta.

| Ferramenta | Chamar em qualquer sessão | Usar como a sessão inteira |
| --- | --- | --- |
| Claude Code | `@prompt-architect` | `claude --agent prompt-architect` |
| Codex | Peça pelo nome: "use o agente prompt-architect" | Não disponível |
| Cursor | `/prompt-architect` | Não disponível |
| Gemini CLI | `@prompt-architect` | Não disponível |
| GitHub Copilot | Escolha com `/agent` | `copilot --agent prompt-architect` |
| OpenCode | Peça pelo nome | Defina `default_agent` como `prompt-architect` |

Gemini CLI: desde 18 de junho de 2026, não atende mais contas gratuitas, Google AI Pro nem Google AI Ultra. Continua funcionando com uma licença Gemini Code Assist Standard ou Enterprise, ou com uma chave de API paga ([anúncio do Google](https://developers.googleblog.com/en/an-important-update-transitioning-gemini-cli-to-antigravity-cli/)).

Acesso a ferramentas: só os agentes do Claude Code e do Gemini CLI são limitados a uma lista de ferramentas. No Codex, Cursor, GitHub Copilot e OpenCode, o agente pode usar tudo o que a sua sessão permitir, então revise as permissões da sua ferramenta.

## Skills

| Skill | Descrição | Argumento |
| --- | --- | --- |
| [`software-agent-skills`](skills/software-agent-skills/) | Instalador: Instala os agentes na sua ferramenta de IA, com as skills de que precisam; pergunta o idioma do chat, onde instalar e o que instalar; também atualiza e desinstala. | Nenhum, `setup` ou `uninstall` |
| [`prompt-draft-structure`](skills/prompt-draft-structure/) | Classifica uma ideia de prompt e a redige em inglês com uma estrutura fixa e regras defensivas. | `<ideia>` ou `setup` |
| [`prompt-audit-quality`](skills/prompt-audit-quality/) | Audita um prompt com um checklist fixo e dá um de quatro vereditos, sem reescrevê-lo. | `<prompt>` ou `setup` |
| [`distill-references`](skills/distill-references/) | Constrói a sua base de conhecimento a partir das pastas e páginas web que você salvou, uma transcrição completa e um resumo completo de cada arquivo, em uma pasta de notas do seu computador, e extrai, com as próprias palavras e com a sua permissão, os princípios que servem ao seu objetivo dessas notas, de uma pasta, um arquivo ou uma página que você indicar, ou de uma busca na web por fontes oficiais; salva a síntese só se você confirmar, para reutilizá-la. Qualquer agente pode usá-la. | `<objetivo>`, `build` ou `setup` |
| [`check-markdown-lint`](skills/check-markdown-lint/) | Revisa o lint dos arquivos Markdown depois de escrevê-los, com o markdownlint-cli2 ou uma lista de regras própria, e só corrige se você confirmar. Qualquer agente pode usá-la. | `<arquivo-ou-pasta>` ou `setup` |
| [`check-shell-directives`](skills/check-shell-directives/) | Encontra as diretivas de comandos de shell que fazem o skills.sh mostrar "Contains shell commands" e as reescreve como passos normais do fluxo, só se você confirmar. Qualquer agente pode usá-la. | `<pasta-da-skill>` ou `setup` |
| [`check-repo-consistency`](skills/check-repo-consistency/) | Encontra inconsistências em um repositório de skills e agentes, como regras que se contradizem, reformulações que divergiram ou rótulos sem todos os idiomas, em uma revisão completa ou na última alteração, e recomenda como corrigir cada uma, sem alterar nenhum arquivo do repositório. Qualquer agente pode usá-la. | `full` ou `change`, cada um seguido opcionalmente do caminho de uma transcrição, `setup` ou nenhum |
| [`evaluate-skill`](skills/evaluate-skill/) | Avalia uma pasta de skill: o formato, a descrição, as instruções, o custo de contexto, o conteúdo inseguro e a sobreposição com outras skills, e escreve um plano de testes com e sem a skill para uma pessoa executar. Informa e recomenda, e nunca edita nem aprova a skill. Qualquer agente pode usá-la. | `<pasta-da-skill>`, seguida opcionalmente de `static`, `overlap` ou `full`; `results <arquivo-do-plano>`; ou `setup` |

### Usar uma skill

Chame uma skill pelo nome e com o argumento da tabela: `/<skill>` no Claude Code, Cursor e GitHub Copilot, `$<skill>` no Codex, ou peça pelo nome no Gemini CLI e no OpenCode. A ferramenta também usa uma skill por conta própria quando o seu pedido combina com a descrição dela. Por exemplo, no Claude Code:

```text
/prompt-audit-quality <cole aqui o seu prompt>
```

Na primeira vez, uma skill só pergunta a configuração que falta; envie `setup` como argumento para mudá-la.

## Instalação

### Opção 1: skills.sh + instalador (recomendada)

1. Instale todas as skills do repositório. A CLI pergunta para quais ferramentas de IA (ela as chama de agents) e o escopo:

   ```bash
   npx skills@latest add martinprodeveloper/software-agent-skills --skill '*'
   ```

2. Na sua ferramenta de IA, execute o instalador (no Claude Code):

   ```text
   /software-agent-skills
   ```

   Ele pergunta o idioma do chat, onde instalar (este projeto ou global) e o que instalar: os agentes com as skills que eles usam (recomendado), os agentes e todas as skills, ou só as skills.

3. Chame um agente na mesma sessão, seguido da sua ideia (no Claude Code; para outras ferramentas, veja [Chamar um agente](#chamar-um-agente)):

   ```text
   @prompt-architect um prompt para resumir os tickets de suporte desta semana
   ```

   Ou execute-o como a sessão inteira: digite `/exit` e depois:

   ```bash
   claude --agent prompt-architect
   ```

   O agente não pergunta nada para começar: usa a configuração recomendada e a mostra no primeiro resultado. Para mudá-la, chame-o com `setup` (`@prompt-architect setup`). Para uma mudança simples e única, ele sugere pedi-la diretamente; você ainda pode montar o prompt.

### Opção 2: Só as skills

Cada skill também funciona sozinha, sem os agentes.

- **Todas as skills:** Execute o comando da opção 1, passo 1, e não execute o instalador. Você tem todas as skills, mas não os agentes, que encadeiam as skills por você (por exemplo, o `prompt-architect` faz um único bloco de perguntas e depois redige, audita, salva e revisa o lint do prompt).

  ```bash
  npx skills@latest add martinprodeveloper/software-agent-skills --skill '*'
  ```

- **Uma skill:**

  ```bash
  npx skills@latest add martinprodeveloper/software-agent-skills --skill <nome>
  ```

- **Várias skills:** Execute o comando sem `--skill`: a CLI mostra todas as skills do repositório e você as marca com a barra de espaço.

### Opção 3: Manual

Clone o repositório e depois copie à mão as pastas das skills e o arquivo do agente, no escopo que quiser:

```bash
git clone https://github.com/martinprodeveloper/software-agent-skills.git
cd software-agent-skills

# Global: disponível em todos os seus projetos
mkdir -p ~/.claude/skills ~/.claude/agents
cp -r skills/* ~/.claude/skills/
cp skills/software-agent-skills/assets/prompt-architect.md ~/.claude/agents/

# Ou projeto: só este projeto, versionado com git
mkdir -p .claude/skills .claude/agents
cp -r skills/* .claude/skills/
cp skills/software-agent-skills/assets/prompt-architect.md .claude/agents/
```

Para outra ferramenta, copie para a pasta de agentes dela o arquivo dessa ferramenta que está em `skills/software-agent-skills/assets/`, por exemplo `prompt-architect.codex.toml` como `~/.codex/agents/prompt-architect.toml`. A tabela de ferramentas do instalador lista cada arquivo e pasta.

## Projeto ou global

| Escopo | Onde fica | Use quando |
| --- | --- | --- |
| Projeto | As pastas de skills e de agentes da sua ferramenta, no projeto (no Claude Code, `.claude/skills/` e `.claude/agents/`) | Você quer os agentes só em um projeto, ou quer versioná-los com a equipe no git. |
| Global | As pastas de skills e de agentes da sua ferramenta, na sua pasta de usuário (no Claude Code, `~/.claude/skills/` e `~/.claude/agents/`) | Você quer os agentes em todos os seus projetos. |

No Cursor, Gemini CLI, GitHub Copilot e OpenCode, as skills globais podem ficar em `~/.agents/skills/`, uma pasta que essas ferramentas também leem.

Instale as skills e os agentes no mesmo escopo: um agente global usado em outro projeto não encontra as skills instaladas só neste. O instalador recomenda o escopo onde encontra as skills.

## Idioma e configuração

- Na primeira vez, o instalador faz primeiro uma pergunta: **o idioma do chat** (`en`, `es` ou `pt`). Os agentes e as skills falam com você nesse idioma.
- Todo o resto (agentes, skills, prompts gerados e arquivos salvos) está em inglês, exceto as transcrições da sua base de conhecimento, que mantêm o idioma de cada arquivo, e os títulos originais que iniciam cada seção dos resumos: os modelos rendem melhor com instruções em inglês, e isso usa menos tokens.
- Um prompt mostrado para revisão aparece no idioma do chat; a versão que é salva ou copiada está em inglês.
- As respostas são salvas em `~/.config/software-agent-skills/config.json`, um único arquivo compartilhado por todos os agentes e skills.
- Para mudar o idioma do chat, execute `/software-agent-skills setup`. Para mudar a configuração de um agente, inicie-o e envie `setup` como primeira mensagem ou depois que ele terminar uma tarefa.

## Atualizar

```bash
npx skills@latest update
```

Depois execute `/software-agent-skills` de novo: ele compara os arquivos dos agentes e pergunta antes de sobrescrever os que mudaram.

As skills que o instalador adicionou ficam na versão que ele instalou, então o `update` não as altera: execute `/software-agent-skills` para ver a versão mais nova e passar para ela.

O `update` substitui cada skill instalada que mudou no repositório, e as alterações que você fez dentro dela se perdem, sem aviso da CLI de skills. Para manter a sua própria versão, não edite as cópias instaladas: faça as alterações no seu próprio clone ou fork e instale a partir dele. Com um fork, `npx skills@latest add <seu-usuario>/software-agent-skills --skill '*'`, e o `update` passa a seguir o seu fork.

Se você instalou a partir de uma pasta local, como o seu próprio clone, o `update` pula essas skills. Execute o `add` de novo com a pasta e depois `/software-agent-skills`:

```bash
npx skills@latest add /caminho/para/software-agent-skills --skill '*'
```

Isso substitui as cópias instaladas, então faça as suas alterações na pasta, não nas cópias.

## Desinstalar

```text
/software-agent-skills uninstall
```

Mostra o que encontrou (neste projeto e no global) e pergunta o que desinstalar, na mesma ordem do instalador: os agentes com as skills que eles usam e o instalador (recomendado), os agentes e todas as skills, ou só as skills, quando não há nenhum agente instalado. Remove as skills pelo nome, então as de outros repositórios não são afetadas, e apaga a configuração, as suas correções salvas e o cache (`~/.cache/software-agent-skills/`) só se não sobrar nenhuma skill deste repositório. Nunca apaga as notas da sua base de conhecimento (`~/knowledge-notes/` por padrão): diz onde elas estão.

Para remover as skills que ficam, ou as que você instalou sem o instalador, remova-as pelo nome: `npx skills@latest remove <nome>`, com `-g` para as skills globais.

## Roadmap

- **v1.0.0:** O agente `prompt-architect` com as suas skills, o instalador e as skills que qualquer agente pode usar.
- **Próximo:** Mais agentes para o desenvolvimento de software, nas próximas versões.

## Ajuda

Encontrou um problema ou tem uma pergunta? [Abra uma issue](https://github.com/martinprodeveloper/software-agent-skills/issues).

## Contribuir

As convenções dos agentes e das skills estão no [AGENTS.md](AGENTS.md), junto com as verificações que se executam depois de cada mudança; a principal é `scripts/validate-skills.sh`.

## Licença

[MIT](LICENSE)
