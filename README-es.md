[Read in English](README.md) · [Ler em português](README-pt.md)

# software-agent-skills

Agentes de software construidos con skills reutilizables. El primero, `prompt-architect`, es de ingeniería de prompts; en próximas versiones llegarán más agentes para el desarrollo de software.

- **Agentes:** Roles que conversan contigo, deciden el siguiente paso y llaman a las skills. Funcionan en Claude Code, Codex, Cursor, Gemini CLI, GitHub Copilot y OpenCode.
- **Skills:** Siguen el formato Agent Skills (`SKILL.md`), así que también funcionan solas en Codex, Cursor, Gemini CLI y otras herramientas de IA que lo soportan. Se distribuyen por [skills.sh](https://skills.sh).

## Requisitos

- [Node.js](https://nodejs.org) 22.20 o superior, para `npx`: la CLI de skills funciona con él.
- Una herramienta de IA compatible con Agent Skills: Claude Code, Codex, Cursor, Gemini CLI, GitHub Copilot u OpenCode para los agentes, y cualquiera compatible para las skills.

## Inicio rápido

```bash
npx skills@latest add martinprodeveloper/software-agent-skills --skill '*'
```

Después:

1. Abre tu herramienta de IA y ejecuta el instalador: `/software-agent-skills` en Claude Code, Cursor y GitHub Copilot, `$software-agent-skills` en Codex, o pídelo por su nombre en Gemini CLI y OpenCode.
2. Llama a `prompt-architect` con tu idea, en la misma sesión. En Claude Code, escribe `@prompt-architect` y tu idea; para otras herramientas, mira [Llamar a un agente](#llamar-a-un-agente).
3. En Claude Code también puedes usarlo como toda la sesión: escribe `/exit`, luego `claude --agent prompt-architect`, y escribe tu idea.

## Agentes

| Agente | Descripción | Skills que usa | Iniciar |
| --- | --- | --- | --- |
| `prompt-architect` | Convierte una idea en un prompt en inglés, estructurado y autoauditado (prompt único, cadena de prompts o prompt maestro), listo para que lo apruebes. | `prompt-draft-structure`, `prompt-audit-quality`, `check-markdown-lint`, `distill-references` | Mira [Llamar a un agente](#llamar-a-un-agente) |

### Llamar a un agente

Los agentes funcionan en Claude Code, Codex, Cursor, Gemini CLI, GitHub Copilot y OpenCode. El instalador copia cada uno en el formato propio de tu herramienta.

| Herramienta | Llamarlo en cualquier sesión | Usarlo como toda la sesión |
| --- | --- | --- |
| Claude Code | `@prompt-architect` | `claude --agent prompt-architect` |
| Codex | Pídelo por su nombre: "usa el agente prompt-architect" | No disponible |
| Cursor | `/prompt-architect` | No disponible |
| Gemini CLI | `@prompt-architect` | No disponible |
| GitHub Copilot | Elígelo con `/agent` | `copilot --agent prompt-architect` |
| OpenCode | Pídelo por su nombre | Pon `default_agent` en `prompt-architect` |

Gemini CLI: desde el 18 de junio de 2026 ya no atiende cuentas gratuitas, Google AI Pro ni Google AI Ultra. Sigue funcionando con una licencia Gemini Code Assist Standard o Enterprise, o con una clave de API de pago ([anuncio de Google](https://developers.googleblog.com/en/an-important-update-transitioning-gemini-cli-to-antigravity-cli/)).

Acceso a herramientas: solo los agentes de Claude Code y Gemini CLI están limitados a una lista de herramientas. En Codex, Cursor, GitHub Copilot y OpenCode, el agente puede usar todo lo que permita tu sesión, así que revisa los permisos de tu herramienta.

## Skills

| Skill | Descripción | Argumento |
| --- | --- | --- |
| [`software-agent-skills`](skills/software-agent-skills/) | Instalador: Instala los agentes en tu herramienta de IA, con las skills que necesitan; pregunta el idioma del chat, dónde instalar y qué instalar; también actualiza y desinstala. | Ninguno, `setup` o `uninstall` |
| [`prompt-draft-structure`](skills/prompt-draft-structure/) | Clasifica una idea de prompt y la redacta en inglés con una estructura fija y reglas defensivas. | `<idea>` o `setup` |
| [`prompt-audit-quality`](skills/prompt-audit-quality/) | Audita un prompt con un checklist fijo y da uno de cuatro dictámenes, sin reescribirlo. | `<prompt>` o `setup` |
| [`distill-references`](skills/distill-references/) | Construye tu base de conocimiento a partir de las carpetas y páginas web que guardaste, una transcripción completa y un resumen completo de cada archivo, en una carpeta de notas de tu computadora, y extrae, con sus propias palabras y con tu permiso, los principios que sirven a tu objetivo desde esas notas, una carpeta, un archivo o una página que indiques, o una búsqueda web de fuentes oficiales; guarda la síntesis solo si lo confirmas, para reutilizarla. Cualquier agente puede usarla. | `<objetivo>`, `build` o `setup` |
| [`check-markdown-lint`](skills/check-markdown-lint/) | Revisa el lint de los archivos Markdown después de escribirlos, con markdownlint-cli2 o una lista de reglas propia, y solo corrige si confirmas. Cualquier agente puede usarla. | `<archivo-o-carpeta>` o `setup` |
| [`check-shell-directives`](skills/check-shell-directives/) | Encuentra las directivas de comandos de shell por las que skills.sh muestra "Contains shell commands" y las reescribe como pasos normales del flujo, solo si confirmas. Cualquier agente puede usarla. | `<carpeta-de-skill>` o `setup` |
| [`check-repo-consistency`](skills/check-repo-consistency/) | Encuentra inconsistencias en un repositorio de skills y agentes, como reglas que se contradicen, reformulaciones que se desviaron o etiquetas sin todos los idiomas, en una revisión completa o en el último cambio, y recomienda cómo corregir cada una, sin cambiar ningún archivo del repositorio. Cualquier agente puede usarla. | `full` o `change`, cada uno seguido opcionalmente de la ruta de una transcripción, `setup` o ninguno |
| [`evaluate-skill`](skills/evaluate-skill/) | Evalúa una carpeta de skill: su formato, descripción, instrucciones, costo de contexto, contenido inseguro y solapamiento con otras skills, y escribe un plan de pruebas con y sin la skill para que lo corra una persona. Informa y recomienda, y nunca edita ni aprueba la skill. Cualquier agente puede usarla. | `<carpeta-de-skill>`, seguida opcionalmente de `static`, `overlap` o `full`; `results <archivo-del-plan>`; o `setup` |

### Usar una skill

Llama a una skill con su nombre y el argumento de la tabla: `/<skill>` en Claude Code, Cursor y GitHub Copilot, `$<skill>` en Codex, o pídela por su nombre en Gemini CLI y OpenCode. La herramienta también usa una skill por su cuenta cuando tu pedido encaja con su descripción. Por ejemplo, en Claude Code:

```text
/prompt-audit-quality <pega aquí tu prompt>
```

La primera vez, una skill solo pregunta la configuración que le falta; envíale `setup` como argumento para cambiarla.

## Instalación

### Opción 1: skills.sh + instalador (recomendada)

1. Instala todas las skills del repositorio. La CLI pregunta para qué herramientas de IA (las llama agents) y el alcance:

   ```bash
   npx skills@latest add martinprodeveloper/software-agent-skills --skill '*'
   ```

2. En tu herramienta de IA, ejecuta el instalador (en Claude Code):

   ```text
   /software-agent-skills
   ```

   Te pregunta el idioma del chat, dónde instalar (este proyecto o global) y qué instalar: los agentes con las skills que usan (recomendado), los agentes y todas las skills, o solo las skills.

3. Llama a un agente en la misma sesión, seguido de tu idea (en Claude Code; para otras herramientas, mira [Llamar a un agente](#llamar-a-un-agente)):

   ```text
   @prompt-architect un prompt para resumir los tickets de soporte de esta semana
   ```

   O ejecútalo como toda la sesión: escribe `/exit` y luego:

   ```bash
   claude --agent prompt-architect
   ```

   El agente no te pregunta nada para empezar: usa la configuración recomendada y te la muestra en su primer resultado. Para cambiarla, llámalo con `setup` (`@prompt-architect setup`). Para un cambio simple y de una sola vez, sugiere pedirlo directamente; igual puedes armar el prompt.

### Opción 2: Solo las skills

Cada skill también funciona sola, sin los agentes.

- **Todas las skills:** Ejecuta el comando de la opción 1, paso 1, y no ejecutes el instalador. Tienes todas las skills, pero no los agentes, que encadenan las skills por ti (por ejemplo, `prompt-architect` hace un solo bloque de preguntas y luego redacta, audita, guarda y revisa el lint del prompt).

  ```bash
  npx skills@latest add martinprodeveloper/software-agent-skills --skill '*'
  ```

- **Una skill:**

  ```bash
  npx skills@latest add martinprodeveloper/software-agent-skills --skill <nombre>
  ```

- **Varias skills:** Ejecuta el comando sin `--skill`: la CLI muestra todas las skills del repositorio y las marcas con la barra espaciadora.

### Opción 3: Manual

Clona el repositorio y después copia a mano las carpetas de las skills y el archivo del agente, en el alcance que quieras:

```bash
git clone https://github.com/martinprodeveloper/software-agent-skills.git
cd software-agent-skills

# Global: disponible en todos tus proyectos
mkdir -p ~/.claude/skills ~/.claude/agents
cp -r skills/* ~/.claude/skills/
cp skills/software-agent-skills/assets/prompt-architect.md ~/.claude/agents/

# O proyecto: solo este proyecto, versionado con git
mkdir -p .claude/skills .claude/agents
cp -r skills/* .claude/skills/
cp skills/software-agent-skills/assets/prompt-architect.md .claude/agents/
```

Para otra herramienta, copia en su carpeta de agentes el archivo de esa herramienta que está en `skills/software-agent-skills/assets/`, por ejemplo `prompt-architect.codex.toml` como `~/.codex/agents/prompt-architect.toml`. La tabla de herramientas del instalador lista cada archivo y carpeta.

## Proyecto o global

| Alcance | Dónde queda | Úsalo cuando |
| --- | --- | --- |
| Proyecto | Las carpetas de skills y de agentes de tu herramienta, en el proyecto (en Claude Code, `.claude/skills/` y `.claude/agents/`) | Quieres los agentes solo en un proyecto, o versionarlos con el equipo en git. |
| Global | Las carpetas de skills y de agentes de tu herramienta, en tu carpeta de usuario (en Claude Code, `~/.claude/skills/` y `~/.claude/agents/`) | Quieres los agentes en todos tus proyectos. |

En Cursor, Gemini CLI, GitHub Copilot y OpenCode, las skills globales pueden quedar en `~/.agents/skills/`, una carpeta que estas herramientas también leen.

Instala las skills y los agentes en el mismo alcance: un agente global usado en otro proyecto no encuentra las skills instaladas solo en este. El instalador te recomienda el alcance donde encuentra las skills.

## Idioma y configuración

- La primera vez, el instalador hace primero una pregunta: **el idioma del chat** (`en`, `es` o `pt`). Los agentes y las skills te hablan en ese idioma.
- Todo lo demás (agentes, skills, prompts generados y archivos guardados) está en inglés, salvo las transcripciones de tu base de conocimiento, que conservan el idioma de cada archivo, y los títulos originales con los que empieza cada sección de sus resúmenes: los modelos rinden mejor con instrucciones en inglés y se gastan menos tokens.
- Un prompt que se muestra para revisar aparece en el idioma del chat; la versión que se guarda o se copia está en inglés.
- Las respuestas se guardan en `~/.config/software-agent-skills/config.json`, un solo archivo compartido por todos los agentes y skills.
- Para cambiar el idioma del chat, ejecuta `/software-agent-skills setup`. Para cambiar la configuración de un agente, inícialo y envía `setup` como primer mensaje o después de que termine una tarea.

## Actualizar

```bash
npx skills@latest update
```

Después vuelve a ejecutar `/software-agent-skills`: compara los archivos de los agentes y te pregunta antes de sobrescribir los que cambiaron.

Las skills que añadió el instalador se quedan en la versión que instaló, así que `update` no las cambia: ejecuta `/software-agent-skills` para ver la versión más nueva y pasar a ella.

`update` reemplaza cada skill instalada que haya cambiado en el repositorio, y los cambios que hiciste dentro de ella se pierden, sin aviso de la CLI de skills. Para conservar tu propia versión, no edites las copias instaladas: haz tus cambios en tu propio clon o fork e instala desde ahí. Con un fork, `npx skills@latest add <tu-usuario>/software-agent-skills --skill '*'`, y `update` sigue entonces a tu fork.

Si instalaste desde una carpeta local, como tu propio clon, `update` se salta esas skills. Vuelve a ejecutar `add` con la carpeta y después `/software-agent-skills`:

```bash
npx skills@latest add /ruta/a/software-agent-skills --skill '*'
```

Reemplaza las copias instaladas, así que haz tus cambios en la carpeta, no en las copias.

## Desinstalar

```text
/software-agent-skills uninstall
```

Te muestra lo que encontró (en este proyecto y en global) y te pregunta qué desinstalar, en el mismo orden que el instalador: los agentes con las skills que usan y el instalador (recomendado), los agentes y todas las skills, o solo las skills, cuando no hay ningún agente instalado. Quita las skills por nombre, así que las de otros repositorios no se tocan, y borra la configuración, tus correcciones guardadas y la caché (`~/.cache/software-agent-skills/`) solo si no queda ninguna skill de este repositorio. Nunca borra las notas de tu base de conocimiento (`~/knowledge-notes/` por defecto): te dice dónde están.

Para quitar las skills que quedan, o las que instalaste sin el instalador, quítalas por nombre: `npx skills@latest remove <nombre>`, con `-g` para las skills globales.

## Roadmap

- **v1.0.0:** El agente `prompt-architect` con sus skills, el instalador y las skills que puede usar cualquier agente.
- **Siguiente:** Más agentes para el desarrollo de software, en próximas versiones.

## Ayuda

¿Encontraste un problema o tienes una pregunta? [Abre un issue](https://github.com/martinprodeveloper/software-agent-skills/issues).

## Contribuir

Las convenciones de los agentes y las skills están en [AGENTS.md](AGENTS.md), junto con las revisiones que se corren después de cada cambio; la principal es `scripts/validate-skills.sh`.

## Licencia

[MIT](LICENSE)
