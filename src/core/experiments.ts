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
export type Experiment={title:string;detail:string;lesson:string;context:string;metrics:Metric[];formula:string;finding:string;category:string};
export function runExperiments():Experiment[]{
 const {publicKey,privateKey}=generateKeyPair(23n,5n,6n).output;
 const a=encryptBlock(13n,publicKey,3n).output,b=encryptBlock(13n,publicKey,4n).output,c=encryptBlock(7n,publicKey,3n).output;
 const recovered=mod(c.c2*modInverse(a.c2,23n)*13n,23n);
 let found=0n;for(let x=1n;x<=21n;x++)if(modPow(5n,x,23n)===publicKey.y){found=x;break;}
 const altered={...a,c2:mod(a.c2*2n,23n)},da=decryptBlock(a,privateKey).output,db=decryptBlock(b,privateKey).output,dt=decryptBlock(altered,privateKey).output;
 return [
 {title:'Randomized encryption',category:'SIFAT ALGORITMA',context:'Plaintext m = 13 dan public key sama. Hanya nilai k yang diubah.',detail:`k=3 → ${pair(a)}; k=4 → ${pair(b)}. Hasil dekripsi: ${da} dan ${db}.`,metrics:[{label:'Enkripsi A · k = 3',value:pair(a),note:`Dekripsi → ${da}`,highlight:true},{label:'Enkripsi B · k = 4',value:pair(b),note:`Dekripsi → ${db}`,highlight:true}],formula:`Cₐ ≠ Cᵦ; mₐ = mᵦ = ${da}`,finding:'Ciphertext berbeda, plaintext kembali sama.',lesson:'Gunakan k acak baru untuk setiap blok; variasi ciphertext saja tidak membuktikan keamanan.'},
 {title:'Ephemeral key reuse',category:'KERENTANAN',context:'Dua pesan dummy, m₁ = 13 dan m₂ = 7, memakai k = 3 yang sama.',detail:`Dari plaintext pertama dan kedua ciphertext, plaintext kedua pulih: ${recovered}.`,metrics:[{label:'Ciphertext A · m₁ = 13',value:pair(a)},{label:'Ciphertext B · m₂ = 7',value:pair(c)},{label:'Plaintext B terungkap',value:String(recovered),highlight:true}],formula:`m₂ = ${c.c2} × ${a.c2}⁻¹ × 13 mod 23 = ${recovered}`,finding:'Pemakaian ulang k membocorkan pesan kedua jika pesan pertama diketahui.',lesson:'Jangan sengaja memakai kembali k; grup kecil juga rawan tabrakan acak.'},
 {title:'Weak parameters',category:'KERENTANAN',context:'Cari x pada rentang 1–21 untuk grup edukasi p = 23, g = 5.',detail:`Pencarian x dari public key y=8 menghasilkan x=${found}.`,metrics:[{label:'Modulus p',value:'23'},{label:'Public key y',value:String(publicKey.y)},{label:'Private key ditemukan',value:String(found),highlight:true}],formula:`5ˣ mod 23 = 8 → x = ${found} (kandidat pertama)`,finding:'Private key dapat ditemukan dengan pencarian pada grup kecil.',lesson:'Parameter kecil hanya cocok untuk simulasi, bukan keamanan nyata.'},
 {title:'Ciphertext tampering',category:'KERENTANAN',context:'Ubah c₂ menjadi 2 × c₂ mod 23 tanpa mengubah c₁.',detail:`Ciphertext berubah menjadi ${pair(altered)}. Dekripsi menjadi ${dt} tanpa error.`,metrics:[{label:'Ciphertext asli',value:pair(a),note:`Plaintext → ${da}`},{label:'Ciphertext diubah',value:pair(altered),note:`Dekripsi → ${dt}`,highlight:true}],formula:`c₂′ = 2 × ${a.c2} mod 23 = ${altered.c2}; m′ = 2 × ${da} mod 23 = ${dt}`,finding:'Pesan berubah tanpa error atau peringatan integritas.',lesson:'Textbook ElGamal tidak memberikan autentikasi atau integritas.'}
 ];
}
