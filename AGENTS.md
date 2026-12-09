# Working in this repository

Read the [project brief](planning/brief.md) and the [kickoff for your assignment](README.md). Jason will supply skills for the intent → specifications → guidelines → code workflow in a subsequent revision. Treat the current document organization as provisional. Keep useful work on the science and evidence moving while those skills are being prepared.

## Exchange work between the two local threads

Each thread uses its own checkout. Both publish small, complete checkpoints to the shared default branch so the other thread can read them. Fetch and integrate upstream changes at the start of a session, before acting on a handoff, and when publishing. Stage only your thread's files. If a push races another, fetch and rebase your own unpublished commits in a clean checkout, preserve both sets of changes, then push normally. Respect existing local changes or branch protections if encountered.

| Owner | Writes | Reads from the other thread |
| --- | --- | --- |
| Literature thread (one discovery writer) | `evidence/`, `coordination/literature.md`, Zotero | `coordination/questions.tsv`, `coordination/model.md`, draft design |
| Model thread | `design/`, `coordination/questions.tsv`, `coordination/model.md` | `evidence/`, `coordination/literature.md` |

The [questions table](coordination/questions.tsv) is the shared index. The model thread maintains stable question IDs and definitions. The literature thread links observations and syntheses by those IDs. For a new process without a question ID, the literature thread may assign a stable `LQ-...` identifier, use it in its evidence records immediately and announce it in its handoff. The model thread then adds that same identifier to the index and records how it enters the design. Preserve earlier identifiers when a definition changes materially, and explain the relationship to its successor.

At each substantive checkpoint, append a dated note in your own handoff with the affected IDs, file paths, result, and any specific question for the other thread. Read the counterpart's latest note as part of the next checkpoint. If a colleague's finding changes your interpretation, cite the affected record in your reply. Routine progress does not require synchronized schedules, joint edits, issues, or meetings.

Commit shareable scientific notes and bibliographic metadata. Keep credentials, workstation paths containing personal details, licensed PDFs, unpublished restricted data, and local Zotero databases out of this public repository. If an internal item matters, record only a shareable reference and the access limitation.
