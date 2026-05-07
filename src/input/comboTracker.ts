export type ComboState = {
  count: number;
  tier: "idle" | "flow" | "rush" | "burst" | "meteor";
};

export class ComboTracker {
  private lastInputAt = 0;
  private count = 0;

  push(now: number): ComboState {
    const delta = now - this.lastInputAt;

    if (delta <= 800) {
      this.count += 1;
    } else if (delta > 1500) {
      this.count = 1;
    } else {
      this.count = Math.max(1, this.count);
    }

    this.lastInputAt = now;
    return this.current();
  }

  current(): ComboState {
    if (this.count >= 50) return { count: this.count, tier: "meteor" };
    if (this.count >= 20) return { count: this.count, tier: "burst" };
    if (this.count >= 10) return { count: this.count, tier: "rush" };
    if (this.count >= 5) return { count: this.count, tier: "flow" };
    return { count: this.count, tier: this.count > 0 ? "idle" : "idle" };
  }
}
