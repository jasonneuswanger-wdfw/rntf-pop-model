# Read the trout model design in a browser

Open `reader/index.html` in a completed build. **Population model** contains the three scientific drafts and the explorer user guide. **Design review** opens the age and length-stage comparison, the worked release example, prototype results and the laptop benchmark plan. **Parameter evidence** opens the study estimates, gaps and search requests. Hover over a symbol, focus it with the keyboard, or tap it to read its definition. Each displayed equation links to the implementing source lines or its independent analytic check.

## Build the reader

1. Complete the [workflow setup](../../planning/workflow-setup.md) for the design checkout. In the pinned toolkit checkout, run `npm ci` to install its documentation dependencies.
2. From the trout checkout, run the following command with Node.js and Pandoc on your path. Choose a new or empty output directory. The optional `--node` and `--pandoc` arguments accept executable paths.

   ```sh
   python -B design/reader/build_reader.py ../rntf-pop-model-reader
   ```

3. Open `../rntf-pop-model-reader/reader/index.html` in a browser. To use a local web address, run `python -m http.server 8770 --bind 127.0.0.1 --directory ../rntf-pop-model-reader/reader` and open [the reader](http://127.0.0.1:8770/).

The [manifest](manifest.json) fixes the published trout commit. The [equation terms](../equation-terms.md) supply meanings for displayed equations and for symbols embedded in the surrounding prose. The [glossary](definitions.json) also connects recurring quantities to their source passages. Revise these documents alongside the mathematics.

After reviewing a changed equation and its implementation, adjust the [source landmarks](implementation_anchors.py) and commit the scientific and implementation sources. Run `python -B design/reader/build_reader.py --refresh-bindings COMMIT` with that source revision. Inspect the changed line ranges, rebuild into an empty directory and check the actual glyphs and code links in a browser before sharing the reader. A normal build verifies the recorded equation and code excerpts.
