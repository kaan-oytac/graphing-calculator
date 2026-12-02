import { describe, it, expect } from "vitest";
import { tokenize } from "./lexer";
import { insertImplicitMultiplication } from "./implicitMultiplication";

const texts = (input: string) =>
    insertImplicitMultiplication(tokenize(input)).map(t => t.text);

describe("insertImplicitMultiplication", () => {
    it("adds * between a number and a variable", () => {
        expect(texts("2x")).toEqual(["2", "*", "x", ""]);
    });
});