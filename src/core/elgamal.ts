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
