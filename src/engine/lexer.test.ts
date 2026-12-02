import { describe, it, expect } from "vitest";
import { tokenize } from "./lexer";

// helper: just the texts, so tests are short to write
const texts = (input: string) => tokenize(input).map(t => t.text);

describe("tokenize", () => {
    it("splits a simple expression", () => {
        expect(texts("2+x")).toEqual(["2", "+", "x", ""]);
    });

    it("splits letters into known names and single variables", () => {
        expect(texts("sinx")).toEqual(["sin", "x", ""]);
        expect(texts("xy")).toEqual(["x", "y", ""]);
    });

    it("rejects bad input", () => {
        expect(() => tokenize("3.1.4")).toThrow();
        expect(() => tokenize("_")).toThrow();
    });
});