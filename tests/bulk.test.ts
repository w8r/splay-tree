import { describe, it, expect } from "vitest";
import Tree from "../src/index";

describe("bulk-load", () => {
  it("should allow bulk-insert", () => {
    const tree = new Tree();
    const keys = [1, 2, 3, 4];
    const values = [4, 3, 2, 1];
    tree.load(keys, values);

    expect(tree.keys()).toEqual(keys);
    expect(tree.values()).toEqual(values);
  });

  it("should allow bulk-insert without values", () => {
    const tree = new Tree();
    const keys = [1, 2, 3, 4];
    tree.load(keys);

    expect(tree.keys()).toEqual(keys);
    expect(tree.values()).toEqual(keys.map(() => undefined));
  });

  it("should be able to load into a tree with contents", () => {
    const t = new Tree();
    t.load([22, 56, 0, -10, 12], undefined, true);

    t.load([100, 500, -400, 20, 10], undefined, true);
    expect(t.keys()).toEqual([-400, -10, 0, 10, 12, 20, 22, 56, 100, 500]);
  });

  it("should be able to load less contents into a tree with contents", () => {
    const t = new Tree();
    t.load([100, 500, -400, 20, 10], undefined, true);

    t.load([22], undefined, true);
    expect(t.keys()).toEqual([-400, 10, 20, 22, 100, 500]);
  });

  it("should be able to load more contents into a tree with less contents", () => {
    const t = new Tree();
    t.load([22], undefined, true);

    t.load([100, 500, -400, 20, 10], undefined, true);
    expect(t.keys()).toEqual([-400, 10, 20, 22, 100, 500]);
  });

  it("should be able to load into a tree with contents (interleave)", () => {
    const t = new Tree();
    t.load(Array.from({ length: 10 }, (_, i) => i * 10));
    t.load(Array.from({ length: 10 }, (_, i) => 5 + 10 * i));
    expect(t.keys()).toEqual(Array.from({ length: 20 }, (_, i) => 5 * i));
  });

  it("should update size when loading into a tree with contents", () => {
    const t = new Tree();
    t.load([1, 2]);
    t.load([5, 9]);
    expect(t.keys()).toEqual([1, 2, 5, 9]);
    expect(t.size).toBe(4);

    t.load([3, 4]);
    expect(t.keys()).toEqual([1, 2, 3, 4, 5, 9]);
    expect(t.size).toBe(6);
  });

  it("should presort two sorted lists put together", () => {
    // each half is sorted, so the largest keys are in the middle and at the end
    const n = 50000;
    const keys = Array.from({ length: n }, (_, i) => (i < n / 2 ? 2 * i : 2 * (i - n / 2) + 1));
    const values = keys.map((k) => `v${k}`);
    const t = new Tree<number, string>();
    t.load(keys, values, true);

    const sorted = Array.from({ length: n }, (_, i) => i);
    expect(t.keys()).toEqual(sorted);
    expect(t.values()).toEqual(sorted.map((k) => `v${k}`));
    // both arrays are sorted in place
    expect(keys).toEqual(sorted);
    expect(values).toEqual(t.values());
  });

  it("should keep the order of equal keys when presorting", () => {
    const t = new Tree<number, string>();
    t.load([2, 1, 2, 1, 2], ["a", "b", "c", "d", "e"], true);
    expect(t.keys()).toEqual([1, 1, 2, 2, 2]);
    expect(t.values()).toEqual(["b", "d", "a", "c", "e"]);
  });

  it("should not write to arrays that are already sorted", () => {
    const t = new Tree<number, string>();
    const keys = Object.freeze([1, 2, 3]) as number[];
    const values = Object.freeze(["a", "b", "c"]) as string[];
    t.load(keys, values, true);
    expect(t.values()).toEqual(["a", "b", "c"]);
  });
});
