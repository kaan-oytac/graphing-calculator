import type { Token } from "./lexer";

function endsValue(t: Token): boolean {
    return t.type === "NUMBER" || t.type === "VARIABLE"
        || t.type === "CONSTANT" || t.type === "CLOSEDPARANTHESIS";
}

function startsValue(t: Token): boolean {
    return t.type === "NUMBER" || t.type === "VARIABLE" || t.type === "CONSTANT"
        || t.type === "FUNCTION" || t.type === "OPENPARANTHESIS";
}

export function insertImplicitMultiplication(tokens: Token[]): Token[] {
    const result: Token[] = [];

    for(let i = 0; i < tokens.length; i++){
        result.push(tokens[i]);
        if(i+1 < tokens.length && endsValue(tokens[i]) && startsValue(tokens[i+1])){ // This looks for cases where implicit mult. is applicable. For example, a NUMBER type followed by a FUNCTION type.
            result.push({type: "MULTIPLICATION", text: "*", pos: tokens[i+1].pos});
        }
    }

    return result;   
}