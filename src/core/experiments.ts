import {generateKeyPair,encryptBlock,decryptBlock,mod,modInverse,modPow,stringifyCipher,type Step} from './elgamal.ts';
const pair=(c:{c1:bigint;c2:bigint})=>`(${c.c1}, ${c.c2})`;
export type Metric={label:string;value:string;note?:string;highlight?:boolean};
export type Vector={name:string;expected:string;actual:string;pass:boolean;inputs:Metric[];trace:Step[];formula:string;expectedRaw:string;actualRaw:string};
export function runVectors():Vector[]{
 const keys=generateKeyPair(23n,5n,6n),{publicKey,privateKey}=keys.output;
 const a=encryptBlock(13n,publicKey,3n),b=encryptBlock(13n,publicKey,4n),d=decryptBlock(a.output,privateKey);
 const common=[{label:'Prime p',value:'23'},{label:'Generator g',value:'5'},{label:'Public key y',value:String(publicKey.y)}];
 const enc=(k:string):Metric[]=>[...common,{label:'Plaintext m',value:'13'},{label:'Ephemeral key k',value:k}];
 const make=(name:string,expected:string,actual:string,inputs:Metric[],trace:Step[],formula:string,expectedRaw=expected,actualRaw=actual):Vector=>({name,expected,actual,inputs,trace,formula,expectedRaw,actualRaw,pass:expectedRaw===actualRaw});
 return [make('Key generation','8',String(publicKey.y),[...common.slice(0,2),{label:'Private key x',value:'6'}],keys.trace,'y = gˣ mod p'),make('Encryption k=3','(10, 9)',pair(a.output),enc('3'),a.trace,'c₁ = gᵏ mod p; c₂ = m × yᵏ mod p','[["10","9"]]',stringifyCipher([a.output])),make('Encryption k=4','(4, 3)',pair(b.output),enc('4'),b.trace,'c₁ = gᵏ mod p; c₂ = m × yᵏ mod p','[["4","3"]]',stringifyCipher([b.output])),make('Decryption','13',String(d.output),[{label:'Prime p',value:'23'},{label:'Private key x',value:'6'},{label:'Ciphertext (c₁, c₂)',value:pair(a.output)}],d.trace,'s = c₁ˣ mod p; m = c₂ × s⁻¹ mod p')];
}
