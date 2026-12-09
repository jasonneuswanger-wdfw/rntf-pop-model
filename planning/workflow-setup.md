# Set up the model workflows in a local trout checkout

Use the project instructions in [AGENTS.md](../AGENTS.md) together with the shared scientific workflows. The shared toolkit is private. This public project pins revision `08804bfa1661a0636ad848473fdf7fe36b5b10cf`. The installation and its integrity lock stay on each workstation. This is the project's choice about distributing the private material.

## Install and verify the guidance

Run the commands from the **root of your trout checkout** using Git and Python 3.11 or later. Use a separate sibling directory for the toolkit. The example uses `../rntf-skills-literature` for the literature agent. The model agent should substitute `../rntf-skills-design` throughout so both can start at once. An existing clean toolkit checkout at the exact revision works too.

```sh
git clone --no-checkout https://github.com/jasonneuswanger-wdfw/complex-model-agent-skills.git ../rntf-skills-literature
git -C ../rntf-skills-literature switch --detach 08804bfa1661a0636ad848473fdf7fe36b5b10cf
python ../rntf-skills-literature/tools/adopt.py install . --revision 08804bfa1661a0636ad848473fdf7fe36b5b10cf
python .agents/model-workflows/adopt.py check . --source ../rntf-skills-literature
python .agents/model-workflows/adopt.py check .
```

When reusing a checkout, inspect its remote, state and revision first. Skip the clone for a matching checkout. Fetch the pinned revision if necessary. Preserve any existing work by using a fresh sibling when needed. On Windows, use the available Python 3.11+ launcher in place of `python` if necessary. The source check compares the installed guidance with the pinned Git objects. The last command also works offline. The tracked ignore rules cover the installed paths and leave room for project-owned skills.

Use the installed workflow index with the local routing in [AGENTS.md](../AGENTS.md). If local private-repository access is unavailable, record the unverified setup in your own handoff and continue the evidence or design work that the public project instructions support. Ordinary search and source drafting need no documentation build. A later reader build uses the separate toolkit checkout with its own dependencies, a trout-owned manifest and an explicit revision of the trout sources. A change to the shared-workflow pin is a deliberate project update.
