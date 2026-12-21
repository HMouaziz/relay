// Web rendering accepts bare strings in a div; React Native does not.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const parser=require('../app/node_modules/@babel/parser');
const types=require('../app/node_modules/@babel/types');
function violations(source){
 const errors=[];const ast=parser.parse(source,{sourceType:'module',plugins:['jsx','typescript']});
 function walk(node,inText=false){
  if(!node||typeof node!=='object')return;
  if(Array.isArray(node)){node.forEach(n=>walk(n,inText));return;}
  const jsx=node.type==='JSXElement'||node.type==='JSXFragment';
  const text=inText||(node.type==='JSXElement'&&node.openingElement.name.name==='Text');
  if(jsx&&!text)for(const child of types.react.buildChildren(node))if(child.type==='StringLiteral'&&child.value.length)errors.push(node.loc.start.line);
  for(const [key,value] of Object.entries(node))if(!['loc','start','end','comments','tokens'].includes(key))walk(value,text);
 }
 walk(ast);return errors;
}
assert(violations('const Bad=()=> <>     <View/></>;').length);
const root=path.resolve(__dirname,'../app/src');
function check(dir){for(const item of fs.readdirSync(dir,{withFileTypes:true})){const file=path.join(dir,item.name);if(item.isDirectory())check(file);else if(file.endsWith('.tsx'))assert.deepEqual(violations(fs.readFileSync(file,'utf8')),[],`Bare text outside Text in ${file}`);}}
check(root);console.log('PASS: native JSX text-child safety, including the language-menu whitespace regression.');
