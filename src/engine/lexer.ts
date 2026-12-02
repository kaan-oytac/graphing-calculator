export type TokenType =
  | "NUMBER" | "VARIABLE" | "CONSTANT" | "FUNCTION"
  | "PLUS" | "MINUS" | "MULTIPLICATION" | "DIVISION" | "EXPONENTIATION"
  | "CLOSEDPARANTHESIS" | "OPENPARANTHESIS" | "END";

export interface Token {
  type: TokenType;
  text: string;   // the original characters, e.g. "8.12" or "sin"
  pos: number;    // where it started in the input, useful for error messages
}

const FUNCTIONS = new Set(["sin", "cos", "tan", "sqrt", "log", "ln", "abs", "sec", "csc", "cot"]);
const CONSTANTS = new Set(["e", "pi"]);
const KNOWN_LETTER_SEQUENCES = [...FUNCTIONS, ...CONSTANTS].sort((a, b) => b.length - a.length);

export function tokenize(input: string): Token[] {
    const tokens: Token[] = [];
    let pos = 0;

    while(pos < input.length){
        const char_in_input = input[pos];

        if(/\s/.test(char_in_input)){ // basically looks for any type of white space, including tab.
            pos++;
            continue;
        }

        // Checks the type of token. Like if it's basically a plus or minus etc.

        switch (char_in_input){
            case "+":
                tokens.push({type: "PLUS", text: char_in_input, pos});
                pos++;
                continue;
            case "-":
                tokens.push({type: "MINUS", text: char_in_input, pos});
                pos++;
                continue;
            case "*":
                tokens.push({type: "MULTIPLICATION", text: char_in_input, pos});
                pos++;
                continue;
            case "/":
                tokens.push({type: "DIVISION", text: char_in_input, pos});
                pos++;
                continue;
            case "^":
                tokens.push({type: "EXPONENTIATION", text: char_in_input, pos});
                pos++;
                continue;
            case "(":
                tokens.push({type: "OPENPARANTHESIS", text: char_in_input, pos});
                pos++;
                continue;
            case ")":
                tokens.push({type: "CLOSEDPARANTHESIS", text: char_in_input, pos});
                pos++;
                continue;
        }


        if(/[0-9.]/.test(char_in_input)){
            const startingPos = pos;
            let dotCounter = 0;
            let stringOfNumbers = "";

            while(pos < input.length && /[0-9.]/.test(input[pos])){
                if("." === input[pos]){ // Triple equal sign means it checks that one character specifically.
                    dotCounter++;
                    if(dotCounter > 1 || dotCounter < 0){
                        throw new Error("There is a second period somewhere in a number you typed in.");
                    }
                }
                stringOfNumbers+=input[pos];
                pos++;
            }

            if(stringOfNumbers === "."){
                throw new Error("You've typed a standalone period at" + startingPos);
            }

            tokens.push({type: "NUMBER", text: stringOfNumbers, pos: startingPos});
            continue;

        }

        // This part looks into variables, functions, and constants.
        if(/[a-zA-Z]/.test(char_in_input)){
            const startingPos = pos;
            let stringOfVars = "";
            let token_type: TokenType = "VARIABLE";

            //====
            let matched = false; // This variable is essentially just so we don't get stuck in the for loop.
            for (const str of KNOWN_LETTER_SEQUENCES){
                if(input.startsWith(str, pos)){
                    matched = true;
                    if(FUNCTIONS.has(str)){
                        tokens.push({type: "FUNCTION", text: str, pos: pos});
                        pos+=str.length;
                    }else if(CONSTANTS.has(str)){
                        tokens.push({type: "CONSTANT", text: str, pos: pos});
                        pos+=str.length;
                    }
                }
                if(matched){
                    break;
                }
            }

            if(matched){
                continue;
            }

            tokens.push({type: "VARIABLE", text: char_in_input, pos: pos});
            pos++;
            continue;



        }

        throw new Error("Invalid input " + char_in_input + " at " + pos);

    }

    tokens.push({type: "END", text: "", pos: pos});
    return tokens;
}

/* 

OLD CODE THAT DIDN'T WORK:

            while(pos < input.length && /[a-zA-Z]/.test(input[pos])){
                stringOfVars+= input[pos];
                pos++;
            }

            //var token_type: TokenType = "VARIABLE";
            if(FUNCTIONS.has(stringOfVars)){
                token_type = "FUNCTION";
            }else if(CONSTANTS.has(stringOfVars)){
                token_type = "CONSTANT"
            }

            tokens.push({type: token_type, text: stringOfVars, pos: startingPos});
            continue;

*/