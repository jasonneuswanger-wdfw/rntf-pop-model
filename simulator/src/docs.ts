declare const __TROUT_DOCS_REVISION__: string;
declare const __TROUT_READER__: string;
const pages = {
  plan: ['resident-fishery-stage-plan', 'design/resident-fishery-stage-plan.md'],
  deferred: ['deferred-expansions', 'design/deferred-expansions.md'],
  guide: ['explorer-guide', 'simulator/README.md'],
  intent: ['biological-intent', 'design/biological-intent.md'],
  law: ['projection-law', 'design/projection-specification.tex'],
  evidence: ['parameter-evidence', 'design/parameter-evidence.md'],
  methods: ['implementation', 'design/implementation-guidelines.md'],
} as const;
export function docLink(page: keyof typeof pages) {
  const [html, file] = pages[page];
  return __TROUT_READER__
    ? __TROUT_READER__ + 'docs/' + html + '.html'
    : 'https://github.com/jasonneuswanger-wdfw/rntf-pop-model/blob/' +
        __TROUT_DOCS_REVISION__ +
        '/' +
        file;
}
