import { describe, it, expect } from "vitest";
import { tokenize } from "./lexer";
import { insertImplicitMultiplication } from "./implicitMultiplication";
import { parse } from "./parser";

// Runs all three steps: text → tokens → tokens with * added → tree
const tree = (input: string) => parse(insertImplicitMultiplication(tokenize(input)));

describe("parse", () => {
    it("reads a single number", () => {
        expect(tree("7")).toEqual({ kind: "number", value: 7 });
    });

    it("groups + and - left to right", () => {
        expect(tree("1 + 2 - 3")).toEqual({
            kind: "binary", op: "-",
            left: {
                kind: "binary", op: "+",
                left:  { kind: "number", value: 1 },
                right: { kind: "number", value: 2 },
            },
            right: { kind: "number", value: 3 },
        });
    });

    it("does * before +", () => {
        expect(tree("2 + 3 * 4")).toEqual({
            kind: "binary", op: "+",
            left: { kind: "number", value: 2 },
            right: {
                kind: "binary", op: "*",
                left:  { kind: "number", value: 3 },
                right: { kind: "number", value: 4 },
            },
        });
    });

    it("turns constants into numbers", () => {
        expect(tree("pi")).toEqual({ kind: "number", value: Math.PI });
    });

    it("handles implicit multiplication", () => {
        expect(tree("3x")).toEqual({
            kind: "binary", op: "*",
            left:  { kind: "number", value: 3 },
            right: { kind: "variable", name: "x" },
        });
    });
});