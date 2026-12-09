# Working in this repository

Read the [project brief](planning/brief.md) and the [kickoff for your assignment](README.md). Follow the [pinned local setup](planning/workflow-setup.md) in your own clone. Once installed, open `.agents/model-workflows/README.md` and follow the relevant skill together with the project-specific routes below.

## Find the owner of a change

These paths are the destinations for the first design drafts. Jason owns adoption of the scientific choices. The agent may write a complete proposed specification under a named assumption and recommend an option while that choice is open.

| Project question | Scientific owner and workflow |
| --- | --- |
| What quantity does the project seek, where and under what fishing exposure? | The brief records settled scope. Draft current biological intent in `design/biological-intent.md`, including census timing, observation meaning, units and population boundaries. Use `classify-changes` for a change in meaning. |
| What law delivers that quantity? | `design/projection-specification.tex` owns the draft equations, support, dependence, boundaries, conditioning and rate definitions. `design/implementation-guidelines.md` owns how the browser and batch engine will realize them. Use `maintain-sources` to edit these layers. |
| What did a study observe, what can transfer to Washington, and what is still a proposal? | The literature thread owns `evidence/` and its [evidence guide](evidence/README.md). Use the question/observation/synthesis IDs. The model thread records rival structures, choices needing Jason, rationale and later resolutions in its handoff or a linked design note. Keep the adopted sources readable without that history. |
| What supports a scientific claim? | Use a focused `review-model` trace for one draft mechanism, from the field observation to the management contrast. Cite available sources and identify any checks that need implementation or new data. The Bayesian review reference applies to the inference actually proposed. Run, comprehensive and product reviews are available for their corresponding questions and artifacts. |

When an accepted change affects multiple layers, begin where its scientific meaning is defined and follow it through the affected equations, implementation guidance, and eventual checks. Write an equation once in its source. Several biological mechanisms or report views may refer to it. The browser and Node.js will share one implementation. Save scenario-specific settings, evidence versions, inputs, and outputs with the analysis that used them.

For later work, `diagnostic-changes` covers changes to the meaning or computation of reported quantities, `publish-docs` covers a generated scientific reader, and `review-model-instance` covers reconstruction of a specific saved analysis. Use `consult-scientific-model` when Jason requests a bounded outside opinion. The two initial assignments are literature synthesis and draft design.

## Exchange work between the two local threads

Each thread uses its own checkout. Both publish small, complete checkpoints to the shared default branch so the other thread can read them. Fetch and integrate upstream changes at the start of a session, before acting on a handoff, and when publishing. Stage only your thread's files. If a push races another, fetch and rebase your own unpublished commits in a clean checkout, preserve both sets of changes, then push normally. Respect existing local changes or branch protections if encountered.

| Owner | Writes | Reads from the other thread |
| --- | --- | --- |
| Literature thread (one discovery writer) | `evidence/`, `coordination/literature.md`, Zotero | `coordination/questions.tsv`, `coordination/model.md`, draft design |
| Model thread | `design/`, `coordination/questions.tsv`, `coordination/model.md` | `evidence/`, `coordination/literature.md` |

The [questions table](coordination/questions.tsv) is the shared index. The model thread maintains stable question IDs and definitions. The literature thread links observations and syntheses by those IDs. For a new process without a question ID, the literature thread may assign a stable `LQ-...` identifier, use it in its evidence records immediately and announce it in its handoff. The model thread then adds that same identifier to the index and records how it enters the design. Preserve earlier identifiers when a definition changes materially, and explain the relationship to its successor.

At each substantive checkpoint, append a dated note in your own handoff with the affected IDs, file paths, result, and any specific question for the other thread. Read the counterpart's latest note as part of the next checkpoint. If a colleague's finding changes your interpretation, cite the affected record in your reply. Routine progress does not require synchronized schedules, joint edits, issues, or meetings.

Commit shareable scientific notes and bibliographic metadata. Keep credentials, workstation paths containing personal details, licensed PDFs, unpublished restricted data, and local Zotero databases out of this public repository. If an internal item matters, record only a shareable reference and the access limitation.
