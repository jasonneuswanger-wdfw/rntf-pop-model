# Read the trout model design in a browser

Open `reader/index.html` in a completed build. **Population model** contains the three scientific drafts and the explorer user guide. **Design review** opens the age and length-stage comparison, the worked release example, prototype results and the laptop benchmark plan. **Parameter evidence** opens the study estimates, gaps and search requests. Links from the drafts open the corresponding equation or evidence record.

## Build the reader

1. Complete the [workflow setup](../../planning/workflow-setup.md) for the design checkout. In the pinned toolkit checkout, run `npm ci` to install its documentation dependencies.
2. From the trout checkout, run the following command with Node.js and Pandoc on your path. Choose a new or empty output directory. The optional `--node` and `--pandoc` arguments accept executable paths.

   ```sh
   python -B design/reader/build_reader.py ../rntf-pop-model-reader
   ```

3. Open `../rntf-pop-model-reader/reader/index.html` in a browser. To use a local web address, run `python -m http.server 8770 --bind 127.0.0.1 --directory ../rntf-pop-model-reader/reader` and open [the reader](http://127.0.0.1:8770/).

The [manifest](manifest.json) selects source documents, sections, and equation roles at a specific trout revision. The [glossary](definitions.json) links selected terms and symbols to passages from that revision. When refreshing the reader, review both files against the new sources. The Markdown, LaTeX, and evidence tables remain the documents to edit.
