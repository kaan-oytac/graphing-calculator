import type { Token, TokenType } from "./lexer";

export type Node = // This is that one tree structure thing I saw that does BEDMAS.
| {kind: "number"; value: number}
| {kind: "variable"; name: string}
| {kind: "unary"; op: "-"; operand: Node}
| {kind: "binary"; op: "*" | "/" | "+" | "-" | "^"; left: Node; right: Node}
| {kind: "call"; name: string; arg: Node}

class Parser{

    private tokens: Token[];
    private pos = 0;

    constructor(tokens: Token[]){
        this.tokens = tokens;
    }

    //Look at current token without adding to the index, hence the name "peek".
    public peek(): Token{
        return this.tokens[this.pos];
    }

    // returns current token but moves on to the next token by adding to the index.
    public goToNext() {
        return this.tokens[this.pos++];
    }

    parseAddition(): Node{
        let what_is_left = this.parseMultiplication();

        while(this.peek().type === "PLUS" || this.peek().type === "MINUS"){
            const operator = this.goToNext();
            const what_is_right = this.parseMultiplication();
            // what_is_left is what is left of the operator. 
            // Looking at type Node, you can see that the definition of left is type Node, showing flexibility.
            what_is_left = {
                kind: "binary", 
                op: operator.text as "-" | "+", // Makes sure it is type PLUS or MINUS. 
                //"as" is the thing that narrows down the type.
                left: what_is_left,
                right: what_is_right
            };
            if(this.peek().type === "END"){
                break;
            }
        }

        return what_is_left;
    }

    parseMultiplication(): Node{ // This will have to read the term after the current node
        // use 3x+2 as an example --> 3 * x + 2

        let what_is_left = this.parseUnary();

        while(this.peek().type === "MULTIPLICATION" || this.peek().type === "DIVISION"){
            const operator = this.goToNext();
            const what_is_right = this.parseUnary();
            // what_is_left is what is left of the operator. 
            // Looking at type Node, you can see that the definition of left is type Node, showing flexibility.
            what_is_left = { 
                kind: "binary",
                op: operator.text as "*" | "/",
                left: what_is_left,
                right: what_is_right
            };
            if(this.peek().type === "END"){
                break;
            }
        }

        return what_is_left;

    }

    parseUnary(): Node{
        const cur_token = this.peek();
        if(cur_token.type === "MINUS"){
            this.goToNext();
            const operand: Node = this.parseUnary();
            return {kind: "unary", op: "-", operand: operand};
        }
        return this.parseExponent();
    }

    parseExponent(): Node{
        const base = this.parseBasic();

        if(this.peek().type === "EXPONENTIATION"){
            this.goToNext();
            const power = this.parseUnary();
            return {kind: "binary", op: "^", left: base, right: power};
        }
        return base;
    }

    parseBasic(): Node{ // This will need to return specific numbers after "*" "/" and return them
        const cur_token = this.goToNext();
         
        if (cur_token.type === "NUMBER") {

            const newNode: Node = {
                kind: "number",
                value: Number(cur_token.text)
            };
            return newNode;

        } else if (cur_token.type === "CONSTANT") {
            let val = 0;
            if (cur_token.text === "e") {
                val = Math.E;
            } else if (cur_token.text === "pi") {
                val = Math.PI;
            }
            // Make number node with appropriate const values.
            const newNode: Node = {
                kind: "number",
                value: val
            };
            return newNode;
        } else if (cur_token.type === "VARIABLE") {
            return {
                kind: "variable",
                name: cur_token.text
            };
        }else if(cur_token.type === "OPENPARANTHESIS"){
            const inside_brackets: Node = this.parseAddition();
            this.expect("CLOSEDPARANTHESIS");
            return inside_brackets;
        }else if(cur_token.type === "FUNCTION"){
            this.expect("OPENPARANTHESIS");
            const argument: Node = this.parseAddition();
            this.expect("CLOSEDPARANTHESIS");
            return {kind: "call", name: cur_token.text, arg: argument};
        }
        throw new Error("Unexpected " + cur_token.text + " at " + cur_token.pos);
    }

    private expect(type: TokenType): Token {
        if(this.peek().type !== type){
            throw new Error("Expected token with type " + type + ". Found " + this.peek().text + " at " + this.peek().pos);
        }else{
            return this.goToNext();
        }
    }
}

export function parse(tokens: Token[]): Node {
    const parser: Parser = new Parser(tokens);
    const tree: Node = parser.parseAddition();
    if(parser.peek().type !== "END"){
        throw new Error("Unexpected " + parser.peek().text + " at index " + parser.peek().pos);
    }
    return tree;
}



/*
* Pseudo code for parseBasic():
* 
* 
* parseBasic():
*   token = (take the current token and move forward)
*   return a number node whose value is the token's text converted to a number
*
* more pseudo code for parseBasic():
* 
* if the token is OPENPARANTHESIS:
    inside = this.parseAddition()        ← back to the TOP of the chain
    this.expect("CLOSEDPARANTHESIS")
    return inside
* 
* 
* /


/* UNUSED CODE =========
*
* if(this.peek(0).type === "MULTIPLICATION" || this.peek(0).type === "DIVISION" || this.type(0).type === "EXPONENTIATION" || this.peek(0).type === "PLUS"){
*           throw new Error("Standalone operator at index 0");
*      }
*
*    //returns token value at a specified index
*    private peek_custom(index: number): Token{
*        return this.tokens[index];
*   }
*
*/