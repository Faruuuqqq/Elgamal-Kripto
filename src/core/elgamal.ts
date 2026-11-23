/** Textbook ElGamal, educational only. All arithmetic implemented locally. */
export type PublicKey = {p: bigint; g: bigint; y: bigint};
export type PrivateKey = {p: bigint; x: bigint};
export type Cipher = {c1: bigint; c2: bigint};
export type TraceTable = {caption:string; columns:string[]; rows:string[][]};
export type Step = {title: string; formula: string; detail: string[]; explanation?:string; symbolic?:string; tables?:TraceTable[]};
export type Result<T> = {output: T; trace: Step[]};
export const MAX_P = 4294967295n;
function fail(message: string): never { throw new Error(message); }
export function parseIntStrict(v: string): bigint {
  if (!/^\d+$/.test(v.trim()) || v.trim().length > 100) fail('Masukkan bilangan bulat desimal nonnegatif (maks. 100 digit).');
  return BigInt(v.trim());
}
export function mod(a: bigint, n: bigint): bigint { if(n<=0n) fail('Modulus harus positif.'); return ((a%n)+n)%n; }
export function modPow(a: bigint, e: bigint, n: bigint, log?: string[], rows?: string[][]): bigint {
  if(n<=1n || e<0n) fail('Eksponen atau modulus tidak valid.');
  let r=1n; a=mod(a,n); let i=0;
  log?.push(`Inisialisasi: r = 1, b = ${a}, e = ${e} (biner ${e.toString(2)}₂). Baca bit dari kanan ke kiri. Jika bit=1, kalikan r dengan b lalu modulo n; jika bit=0, pertahankan r. Kuadratkan b dan bagi e dengan 2 (bulat ke bawah).`);
  while(e>0n){
    const bit=e%2n, before=r, basis=a, product=r*a, square=a*a;
    if(bit===1n) r=mod(product,n);
    const next=mod(square,n), nextE=e/2n;
    rows?.push([String(++i),String(e),String(bit),String(basis),String(before),bit===1n?`${product} mod ${n} = ${r}`:`Lewati → ${r}`,`${square} mod ${n} = ${next}`,String(nextE)]);
    a=next; e=nextE;
  }
  log?.push(`Eksponen tersisa 0; hasil akhir r = ${r}.`);
  return r;
}
export function extendedGcd(a: bigint,b: bigint,log?: string[], rows?: string[][]) {
  let r=a, next=b, u=1n,v=0n, s=0n,t=1n,i=0;
  log?.push(`Inisialisasi: r₀=${a}, r₁=${b}; (u₀,v₀)=(1,0), (u₁,v₁)=(0,1). Setiap r = u × ${a} + v × ${b}. q = ⌊r lama / r aktif⌋; sisa = r lama − q × r aktif. Perbarui kedua koefisien dengan aturan yang sama.`);
  while(next!==0n){const q=r/next, rem=r-q*next, nu=u-q*v, ns=s-q*t;
    rows?.push([String(++i),String(r),String(next),String(q),String(rem),`${u} − (${q} × ${v}) = ${nu}`,`${s} − (${q} × ${t}) = ${ns}`]);
    log?.push(`${r} = ${q} × ${next} + ${rem}`); [r,next]=[next,rem]; [u,v]=[v,nu]; [s,t]=[t,ns];}
  if(r<0n){r=-r;u=-u;s=-s;} log?.push(`Bézout: ${a} × (${u}) + ${b} × (${s}) = ${r}.`); return {gcd:r,x:u,y:s};
}
export function modInverse(a: bigint,p: bigint,log?: string[],rows?:string[][]) {const r=extendedGcd(mod(a,p),p,log,rows); if(r.gcd!==1n) fail('Invers modular tidak ada.');const inv=mod(r.x,p);log?.push(`GCD = 1, jadi invers ada. Normalisasi koefisien: ((${r.x} mod ${p}) + ${p}) mod ${p} = ${inv}. Verifikasi: ${a} × ${inv} mod ${p} = ${mod(a*inv,p)}.`);return inv;}
export function isPrime(p: bigint): boolean {
  if(p<2n) return false; if(p===2n) return true; if(p%2n===0n) return false;
  for(let i=3n;i*i<=p;i+=2n) if(p%i===0n) return false; return true;
}
export function primeFactors(n: bigint): bigint[] {
  if(n<1n) fail('Faktorisasi membutuhkan bilangan positif.');
  const result:bigint[]=[]; for(let d=2n;d*d<=n;d=d===2n?3n:d+2n){if(n%d===0n){result.push(d);while(n%d===0n)n/=d;}} if(n>1n)result.push(n); return result;
}
export function isGenerator(g: bigint,p: bigint):boolean {return p>=5n && p<=MAX_P && isPrime(p) && g>1n && g<p && primeFactors(p-1n).every(q=>modPow(g,(p-1n)/q,p)!==1n);}
export function validatePrime(p: bigint) {if(p<5n || p>MAX_P || !isPrime(p)) fail(`p harus prima dalam rentang 5–${MAX_P} (batas lab).`);}
function validateGroup(p:bigint,g:bigint) {validatePrime(p);if(!isGenerator(g,p)) fail('g bukan generator modulo p.');}
function inRange(v:bigint,min:bigint,max:bigint,label:string){if(v<min||v>max)fail(`${label} harus berada pada rentang ${min}–${max}.`);}
export function randomBetween(min:bigint,max:bigint):bigint {
  const span=max-min+1n; if(span<=0n)fail('Rentang acak tidak valid.'); if(span===1n)return min;
  const bits=(span-1n).toString(2).length, bytes=Math.ceil(bits/8), mask=(1n<<BigInt(bits))-1n;
  for(;;){const data=globalThis.crypto.getRandomValues(new Uint8Array(bytes));let v=0n;for(const b of data)v=(v<<8n)|BigInt(b);v&=mask;if(v<span)return min+v;}
}
function powerStep(title:string, name:string,a:bigint,e:bigint,p:bigint,trace:boolean,symbolic:string,explanation:string):[bigint,Step] {
  const detail:string[]=[],rows:string[][]=[]; const value=modPow(a,e,p,trace?detail:undefined,trace?rows:undefined);
  return [value,{title,symbolic,explanation,formula:`${name} = ${a}^${e} mod ${p} = ${value}`,detail,tables:trace?[{caption:'Square-and-multiply · bit terkecil terlebih dahulu',columns:['i','e','bit','basis b','r awal','r setelah bit','b² mod p','e berikut'],rows}]:[]}];
}
export function generateKeyPair(p:bigint,g:bigint,x?:bigint):Result<{publicKey:PublicKey;privateKey:PrivateKey}> {
  validateGroup(p,g);const random=x===undefined; x=x??randomBetween(1n,p-2n); inRange(x,1n,p-2n,'x');
  const [y,step]=powerStep('Hitung komponen public key','y',g,x,p,true,'y = g^x mod p','Eksponensiasi modular membentuk public key tanpa perlu menghitung pangkat penuh.');
  const factors=primeFactors(p-1n), rows=factors.map(q=>[String(q),String((p-1n)/q),String(modPow(g,(p-1n)/q,p)),'≠ 1 · valid']);
  return {output:{publicKey:{p,g,y},privateKey:{p,x}},trace:[{title:'Validasi parameter grup',symbolic:'g^((p−1)/q) mod p ≠ 1',explanation:'p harus prima; g harus membangkitkan grup perkalian. Uji semua faktor prima unik dari p−1.',formula:`p = ${p} (prima); p−1 = ${p-1n}; g = ${g}`,detail:[`Trial division: tidak ditemukan pembagi prima hingga √${p}.`,`Faktor prima unik p−1: ${factors.join(', ')}.`,`Rentang generator: 2 ≤ g ≤ ${p-1n}.`],tables:[{caption:'Uji primitive root',columns:['Faktor q','(p−1)/q','Hasil mod p','Status'],rows}]},{title:'Tentukan private key',symbolic:'1 ≤ x ≤ p−2',explanation:random?'Private key dipilih menggunakan CSPRNG dengan rejection sampling.':'Private key diberikan secara manual untuk eksperimen deterministik.',formula:`1 ≤ ${x} ≤ ${p-2n}`,detail:['Validasi rentang berhasil. Private key tidak boleh dibagikan.']},step,{title:'Susun pasangan kunci',formula:`Public key = (${p}, ${g}, ${y}); private key = ${x}`,detail:['Public key dipakai pengirim untuk enkripsi. Private key dipakai penerima untuk dekripsi.']}]};
}
function encryptUnchecked(m:bigint,key:PublicKey,k:bigint,trace:boolean,random=false):Result<Cipher> {
  const {p,g,y}=key;inRange(m,1n,p-1n,'m');inRange(k,1n,p-2n,'k');
  const [c1,a]=powerStep('Hitung komponen pertama','c₁',g,k,p,trace,'c₁ = g^k mod p','Komponen pertama mengirimkan informasi tentang k tanpa mengirim k secara langsung.');
  const [s,b]=powerStep('Hitung shared secret','s',y,k,p,trace,'s = y^k mod p','Shared secret menjadi faktor pengali yang menyamarkan pesan.');
  const c2=mod(m*s,p);
  return {output:{c1,c2},trace:trace?[{title:'Validasi dan parameter blok',formula:`m=${m}; k=${k}; p=${p}; g=${g}; y=${y}`,explanation:'Pesan harus berada pada grup perkalian, dan k harus berada pada rentang yang sah.',detail:[`1 ≤ m=${m} ≤ ${p-1n}.`,`1 ≤ k=${k} ≤ ${p-2n}.`,random?'k berasal dari CSPRNG dengan rejection sampling.':'k manual: hanya untuk test vector atau demonstrasi.']},a,b,{title:'Hitung komponen kedua',symbolic:'c₂ = m × s mod p',formula:`c₂ = ${m} × ${s} mod ${p} = ${c2}`,explanation:'Kalikan plaintext dengan shared secret, lalu ambil sisa pembagian terhadap p.',detail:[`Perkalian: ${m} × ${s} = ${m*s}.`,`Pembagian: ${m*s} = ${m*s/p} × ${p} + ${c2}.`,`Sisa pembagian = ${c2}.`]},{title:'Susun ciphertext',symbolic:'C = (c₁, c₂)',formula:`(${c1}, ${c2})`,detail:['Kirim kedua komponen. Nilai k dan shared secret tidak disertakan dalam ciphertext.']}]:[]};
}
function validatePublic(key:PublicKey){validateGroup(key.p,key.g);inRange(key.y,2n,key.p-1n,'y');}
function validatePrivate(key:PrivateKey){validatePrime(key.p);inRange(key.x,1n,key.p-2n,'x');}
export function encryptBlock(m:bigint,key:PublicKey,k?:bigint):Result<Cipher>{validatePublic(key);return encryptUnchecked(m,key,k??randomBetween(1n,key.p-2n),true,k===undefined);}
function decryptUnchecked(cipher:Cipher,key:PrivateKey,trace:boolean):Result<bigint>{
  const {p,x}=key,{c1,c2}=cipher;inRange(c1,2n,p-1n,'c1');inRange(c2,1n,p-1n,'c2');
  const [s,a]=powerStep('Rekonstruksi shared secret','s',c1,x,p,trace,'s = c₁^x mod p','Karena c₁ = g^k dan y = g^x, penerima mendapatkan shared secret yang sama: g^(kx) mod p.');
  const detail:string[]=[], rows:string[][]=[];const inv=modInverse(s,p,trace?detail:undefined,trace?rows:undefined);const m=mod(c2*inv,p);
  return {output:m,trace:trace?[{title:'Validasi dan parameter blok',formula:`c₁=${c1}; c₂=${c2}; x=${x}; p=${p}`,detail:[`2 ≤ c₁=${c1} ≤ ${p-1n}; 1 ≤ c₂=${c2} ≤ ${p-1n}.`,`1 ≤ x=${x} ≤ ${p-2n}.`]},a,{title:'Cari invers modular',symbolic:'s × s⁻¹ ≡ 1 (mod p)',explanation:'Extended Euclidean Algorithm mencari koefisien Bézout; koefisien untuk s menjadi invers setelah dinormalisasi.',formula:`${s}⁻¹ mod ${p} = ${inv}`,detail,tables:[{caption:'Extended Euclidean Algorithm · pembaruan koefisien',columns:['i','r lama','r aktif','q','sisa','u baru','v baru'],rows}]},{title:'Pulihkan plaintext',symbolic:'m = c₂ × s⁻¹ mod p',formula:`m = ${c2} × ${inv} mod ${p} = ${m}`,explanation:'Invers membatalkan faktor shared secret dari ciphertext.',detail:[`${c2} × ${inv} = ${c2*inv}.`,`${c2*inv} = ${c2*inv/p} × ${p} + ${m}.`,`Plaintext numerik = ${m}. Dekripsi tidak membuktikan autentisitas pesan.`]}]:[]};
}
export function decryptBlock(cipher:Cipher,key:PrivateKey):Result<bigint>{validatePrivate(key);return decryptUnchecked(cipher,key,true);}
export function encryptText(text:string,key:PublicKey):Result<Cipher[]>{
  validatePublic(key);if(key.p<257n)fail('Mode teks membutuhkan p ≥ 257.');const bytes=new TextEncoder().encode(text);if(bytes.length===0||bytes.length>2048)fail('Panjang teks harus 1–2048 byte UTF-8.');
  let trace:Step[]=[];const output=Array.from(bytes,(byte,i)=>{const m=BigInt(byte)+1n;const r=encryptUnchecked(m,key,randomBetween(1n,key.p-2n),i===0,true);if(i===0)trace=[{title:'Encoding byte pertama',symbolic:'m = byte + 1',explanation:'UTF-8 menghasilkan byte, bukan karakter tunggal. Pemetaan +1 menghindari elemen nol.',formula:`${byte} + 1 = ${m}`,detail:[`Total ${bytes.length} byte/blok. Byte pertama: desimal ${byte}, hex 0x${byte.toString(16).padStart(2,'0')}, biner ${byte.toString(2).padStart(8,'0')}.`,'Setiap blok memakai pemilihan k acak yang independen. Pada grup kecil, pengulangan tetap mungkin.']},...r.trace];return r.output;});return {output,trace};
}
export function decryptText(cipher:Cipher[],key:PrivateKey):Result<string>{
  validatePrivate(key);if(key.p<257n)fail('Mode teks membutuhkan p ≥ 257.');if(cipher.length===0||cipher.length>2048)fail('Jumlah blok harus 1–2048.');
  let trace:Step[]=[];const bytes=Uint8Array.from(cipher.map((c,i)=>{const r=decryptUnchecked(c,key,i===0);inRange(r.output,1n,256n,'m hasil decoding');if(i===0)trace=[...r.trace,{title:'Decoding byte pertama',symbolic:'byte = m − 1',formula:`${r.output} − 1 = ${r.output-1n}`,detail:[`Byte pertama: 0x${(r.output-1n).toString(16).padStart(2,'0')}.`,`Gabungkan ${cipher.length} byte dan decode UTF-8 secara ketat.`]}];return Number(r.output-1n);}));return {output:new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes),trace};
}
export function stringifyCipher(c:Cipher[]):string{return JSON.stringify(c.map(({c1,c2})=>[c1.toString(),c2.toString()]));}
export function parseCipher(text:string):Cipher[]{if(text.length>200000)fail('Ciphertext terlalu panjang.');const raw:unknown=JSON.parse(text);if(!Array.isArray(raw)||!raw.length||raw.length>2048)fail('Gunakan array JSON pasangan ciphertext.');return raw.map(pair=>{if(!Array.isArray(pair)||pair.length!==2||!pair.every(v=>typeof v==='string'))fail('Setiap blok harus berupa ["c1","c2"].');return {c1:parseIntStrict(pair[0]),c2:parseIntStrict(pair[1])};});}
