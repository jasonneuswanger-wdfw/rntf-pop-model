declare module 'plotly.js-basic-dist-min' {
  interface PlotlyBundle {
    react(element: HTMLElement, data: object[], layout?: object, config?: object): Promise<HTMLElement>;
    newPlot(element: HTMLElement, data: object[], layout?: object, config?: object): Promise<HTMLElement>;
    purge(element: HTMLElement): void;
    Plots: { resize(element: HTMLElement): Promise<void> };
  }
  const Plotly: PlotlyBundle;
  export default Plotly;
}
