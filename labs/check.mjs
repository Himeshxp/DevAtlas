import {execFileSync,execSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {readdirSync} from 'node:fs'
const cwd=fileURLToPath(new URL('./java/',import.meta.url))
const base=fileURLToPath(new URL('./catalog/',import.meta.url))
const stdio='inherit'
execFileSync('javac',['--release','21',...readdirSync(cwd).filter(s=>s.endsWith('.java'))],{cwd,stdio})
for(const test of ['TrackerTest','Patterns','Replay']) execFileSync('java',['-ea',test],{cwd,stdio})
const offline=process.argv.includes('--offline')
execSync(offline?'mvn -o -B test':'mvn -B test',{cwd:base,stdio})
console.log('Core Java and catalog gate passed')
