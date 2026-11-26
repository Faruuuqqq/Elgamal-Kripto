import {generateKeyPair,encryptBlock,decryptBlock,mod,modInverse,modPow,stringifyCipher,type Step} from './elgamal.ts';
const pair=(c:{c1:bigint;c2:bigint})=>`(${c.c1}, ${c.c2})`;
export type Metric={label:string;value:string;note?:string;highlight?:boolean};
export type Vector={name:string;expected:string;actual:string;pass:boolean;inputs:Metric[];trace:Step[];formula:string;expectedRaw:string;actualRaw:string};
