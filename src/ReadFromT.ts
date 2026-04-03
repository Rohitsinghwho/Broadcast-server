import readline from "readline";

const r1=readline.createInterface({
    input:process.stdin,
    output:process.stdout
});

function ask(question:string):Promise<string>{
    return new Promise((resolve)=>{
        r1.question(question,resolve);
    });
}


export default ask;