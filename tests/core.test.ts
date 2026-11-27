import {test} from 'node:test';import assert from 'node:assert/strict';
import {mod,modPow,modInverse,isPrime,isGenerator,generateKeyPair,encryptBlock,decryptBlock,encryptText,decryptText,randomBetween,parseCipher,stringifyCipher,parseIntStrict} from '../src/core/elgamal.ts';import {runVectors,runExperiments} from '../src/core/experiments.ts';
const {publicKey,privateKey}=generateKeyPair(23n,5n,6n).output;
test('mod normalizes negative values',()=>assert.equal(mod(-1n,23n),22n));
test('modPow and exponent zero',()=>{assert.equal(modPow(5n,6n,23n),8n);assert.equal(modPow(5n,0n,23n),1n);});
test('modPow matches naive calculation for small parameters',()=>{for(let a=1n;a<10n;a++)for(let e=0n;e<20n;e++)assert.equal(modPow(a,e,23n),a**e%23n);});
test('inverse and missing inverse',()=>{assert.equal(modInverse(6n,23n),4n);assert.throws(()=>modInverse(6n,12n));});
test('prime and generator checks',()=>{assert.equal(isPrime(23n),true);assert.equal(isPrime(21n),false);assert.equal(isGenerator(5n,23n),true);assert.equal(isGenerator(4n,23n),false);});
test('example vectors',()=>assert.ok(runVectors().every(v=>v.pass)));
