# Resident native trout population model

This project asks how fishing exposure changes the demography and persistence of resident native trout in Washington streams. The working prototype projects one population under two user-supplied fishing policies. The browser explorer and Node.js batch command run the same TypeScript model. The starting populations are artificial examples for testing assumptions.

To change a fishing rule, inspect a trajectory, or save a comparison, start with the [population explorer](simulator/README.md). Its scientific sources are the [biological intent](design/biological-intent.md), [projection law](design/projection-specification.tex), [engineering guidelines](design/implementation-guidelines.md) and [parameter evidence](design/parameter-evidence.md).

## Start a local Codex thread

Use a different checkout for each thread so that both can work at once. From a parent directory on the local PC, each agent can run its own command.

```sh
git clone https://github.com/jasonneuswanger-wdfw/rntf-pop-model.git rntf-pop-model-literature
git clone https://github.com/jasonneuswanger-wdfw/rntf-pop-model.git rntf-pop-model-design
```

| Thread | Full kickoff | First outputs |
| --- | --- | --- |
| Literature discovery and synthesis | [Literature kickoff](kickoffs/literature.md) | Zotero collection membership, discovery history, source-specific evidence and preliminary range syntheses |
| Model and software design | [Model kickoff](kickoffs/model.md) | Draft intent, mathematical structure, engineering guidance, and prioritized evidence questions |

Read the [project brief](planning/brief.md) for the scientific decisions already made. Each thread follows the [pinned workflow setup](planning/workflow-setup.md) in its own clone and uses [AGENTS.md](AGENTS.md) to find the owner of an equation, an evidence record, or a proposed change. Both threads can start now.

## Find a quantity or a result

Start with the [model questions](coordination/questions.tsv). Look up a question ID in the [evidence observations](evidence/observations.tsv) and [syntheses](evidence/synthesis.tsv). Each observation points to a source and a [discovery event](evidence/discovery.md). The [evidence guide](evidence/README.md) describes the Zotero collections, units of extraction, and conventions. The [literature handoff](coordination/literature.md) and [model handoff](coordination/model.md) contain dated updates for the other thread.
