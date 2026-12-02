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

    it("Completes other test 1", () => {
        expect(texts("2pi")).toEqual(["2", "pi", ""]);
    });

    it("Completes other test 2", () => {
        expect(texts("cos(2x)")).toEqual(["cos", "(", "2", "x", ")", ""]);
    });

    it("Completes other test 3", () => {
        expect(texts("e^x")).toEqual(["e", "^", "x", ""]);
    });

    it("Completes other test 4", () => {
        expect(texts("2 + 1")).toEqual(["2", "+", "1", ""]);
    });

});