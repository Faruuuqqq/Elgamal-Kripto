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
