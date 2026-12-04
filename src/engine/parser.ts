import type { Token } from "./lexer";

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
    private peek(): Token{
        return this.tokens[this.pos];
    }

    // returns current token but moves on to the next token by adding to the index.
    private goToNext() {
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

        let what_is_left = this.parseBasic();

        while(this.peek().type === "MULTIPLICATION" || this.peek().type === "DIVISION"){
            const operator = this.goToNext();
            const what_is_right = this.parseBasic();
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
                val = 2.718281828459045;
            } else if (cur_token.text === "pi") {
                val = 3.141592653589793;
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
        }
        throw new Error("No token with type NUMBER or CONSTANT to return with Node status");
    }

}
export function parse(tokens: Token[]): Node {
    return new Parser(tokens).parseAddition();
}

/*
* Pseudo code for parseBasic():
* 
* 
* parseBasic():
*   token = (take the current token and move forward)
*   return a number node whose value is the token's text converted to a number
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