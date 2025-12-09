const fs = require('fs');
const path = require('path');
console.log('cwd=', process.cwd());
const p = path.resolve(process.cwd(),'locators','login.json');
console.log('path=',p);
try{
  const s = fs.readFileSync(p,'utf8');
  console.log('len', s.length);
  console.log('starts', JSON.stringify(s.slice(0,40)));
  const codes = [];
  for (let i=0;i<5 && i<s.length;i++) codes.push(s.charCodeAt(i));
  console.log('charCodes', codes);
  const parsed = JSON.parse(s);
  console.log('keys=', Object.keys(parsed));
}catch(e){
  console.error('err',e&&e.message);
}
