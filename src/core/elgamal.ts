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
