import { describe, it, expect } from "vitest";
import { tokenize } from "./lexer";
import { insertImplicitMultiplication } from "./implicitMultiplication";
import { parse, type Node } from "./parser";

// Runs all three steps: text → tokens → tokens with * added → tree
const tree = (input: string) => parse(insertImplicitMultiplication(tokenize(input)));

//Shortcuts for notation

const num  = (value: number): Node => ({ kind: "number", value });
const v    = (name: string): Node => ({ kind: "variable", name });
const neg  = (operand: Node): Node => ({ kind: "unary", op: "-", operand });
const bin  = (op: "+" | "-" | "*" | "/" | "^", left: Node, right: Node): Node =>
    ({ kind: "binary", op, left, right });
const call = (name: string, arg: Node): Node => ({ kind: "call", name, arg });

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

    it("does brackets first", () => {
    expect(tree("(1 + 2) * 3")).toEqual({
        kind: "binary", op: "*",
        left: {
            kind: "binary", op: "+",
            left:  { kind: "number", value: 1 },
            right: { kind: "number", value: 2 },
        },
        right: { kind: "number", value: 3 },
    });
});

    it("rejects unbalanced brackets", () => {
        expect(() => tree("(1 + 2")).toThrow();
        expect(() => tree("1 + 2)")).toThrow();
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

// ---------- Negative sign ----------
it("parses a negative variable", () => {
    expect(tree("-x")).toEqual(neg(v("x")));
});

it("treats a minus between two values as subtraction", () => {
    expect(tree("2 - x")).toEqual(bin("-", num(2), v("x")));
});

it("allows a negative after an operator", () => {
    expect(tree("2 * -x")).toEqual(bin("*", num(2), neg(v("x"))));
});

it("allows double negatives", () => {
    expect(tree("--x")).toEqual(neg(neg(v("x"))));
});

// ---------- Exponents ----------
it("parses a simple power", () => {
    expect(tree("x^2")).toEqual(bin("^", v("x"), num(2)));
});

it("groups powers right to left", () => {
    expect(tree("2^3^2")).toEqual(bin("^", num(2), bin("^", num(3), num(2))));
});

it("does the power before the negative sign", () => {
    expect(tree("-3^2")).toEqual(neg(bin("^", num(3), num(2))));
});

it("allows a negative exponent", () => {
    expect(tree("2^-3")).toEqual(bin("^", num(2), neg(num(3))));
});

it("does the power before implicit multiplication", () => {
    expect(tree("2x^2")).toEqual(bin("*", num(2), bin("^", v("x"), num(2))));
});

// ---------- Brackets ----------
it("ignores extra brackets", () => {
    expect(tree("((x))")).toEqual(v("x"));
});

it("multiplies bracket groups", () => {
    expect(tree("(x+1)(x-1)")).toEqual(
        bin("*", bin("+", v("x"), num(1)), bin("-", v("x"), num(1)))
    );
});

// ---------- Functions ----------
it("parses a function call", () => {
    expect(tree("sin(x)")).toEqual(call("sin", v("x")));
});

it("parses an expression inside a function", () => {
    expect(tree("cos(2x + 1)")).toEqual(
        call("cos", bin("+", bin("*", num(2), v("x")), num(1)))
    );
});

it("multiplies a number by a function", () => {
    expect(tree("2sin(x)")).toEqual(bin("*", num(2), call("sin", v("x"))));
});

it("applies a power to the whole function", () => {
    expect(tree("sin(x)^2")).toEqual(bin("^", call("sin", v("x")), num(2)));
});

// ---------- Errors ----------
it("rejects a missing closing bracket", () => {
    expect(() => tree("(1 + 2")).toThrow();
});

it("rejects an extra closing bracket", () => {
    expect(() => tree("1 + 2)")).toThrow();
});

it("rejects an operator with nothing after it", () => {
    expect(() => tree("2 *")).toThrow();
});

it("rejects an operator with nothing before it", () => {
    expect(() => tree("* 2")).toThrow();
});

it("rejects a function without brackets", () => {
    expect(() => tree("sinx")).toThrow();
    expect(() => tree("sin x")).toThrow();
});

it("rejects an empty function call", () => {
    expect(() => tree("sin()")).toThrow();
});

it("rejects empty input", () => {
    expect(() => tree("")).toThrow();
});