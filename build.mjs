import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
const read = file => readFileSync('src/'+file,'utf8')
const code=['fields','rooms','game','pixels','art','scene','vista','client'].map(name =>
  read(name+'.mjs').replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n')
mkdirSync('dist',{recursive:true})
const html=read('index.html').replace('/*style*/',()=>read('style.css')).replace('/*game*/',()=>code)
writeFileSync('dist/the-forbidden-equation.html',html)
console.log(html.length,'characters')
