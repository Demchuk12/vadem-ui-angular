export class HoverIntent {
  private timer?: ReturnType<typeof setTimeout>;
  private hovering = false;
  private focused = false;

  constructor(private readonly display: (open: boolean) => void) {}

  pointer(inside: boolean, type: string): void {
    if (type !== 'mouse' && type !== 'pen') return;
    this.hovering = inside;
    clearTimeout(this.timer);
    if (!this.focused) this.timer = setTimeout(() => this.display(inside), inside ? 500 : 120);
  }

  focus(inside: boolean): void {
    this.focused = inside;
    if (inside || !this.hovering) {
      clearTimeout(this.timer);
      this.display(inside);
    }
  }

  dismiss(): void {
    clearTimeout(this.timer);
    this.focused = this.hovering = false;
    this.display(false);
  }
}
