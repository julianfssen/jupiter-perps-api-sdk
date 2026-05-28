import { VersionedTransaction } from '@solana/web3.js';
import type { ExecuteTransactionResponse, TransactionAction } from './types.js';

export interface SignTransactionWallet {
  signTransaction(transaction: VersionedTransaction): Promise<VersionedTransaction> | VersionedTransaction;
}

export interface ExecuteSignedTransactionInput {
  action: TransactionAction;
  transaction: VersionedTransaction;
}

export type ExecuteSignedTransaction = (input: ExecuteSignedTransactionInput) => Promise<ExecuteTransactionResponse>;

type BufferLike = {
  from(data: string | Uint8Array, encoding?: string): { toString(encoding?: string): string } & Uint8Array;
};

function getBuffer(): BufferLike | null {
  const maybeBuffer = (globalThis as unknown as { Buffer?: BufferLike }).Buffer;

  return maybeBuffer ?? null;
}

export function base64ToBytes(value: string): Uint8Array {
  const buffer = getBuffer();
  if (buffer) {
    return buffer.from(value, 'base64');
  }

  const binary = globalThis.atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

export function bytesToBase64(bytes: Uint8Array): string {
  const buffer = getBuffer();
  if (buffer) {
    return buffer.from(bytes).toString('base64');
  }

  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return globalThis.btoa(binary);
}

export function deserializeTransaction(serializedTxBase64: string): VersionedTransaction {
  return VersionedTransaction.deserialize(base64ToBytes(serializedTxBase64));
}

export function serializeTransaction(transaction: VersionedTransaction): string {
  return bytesToBase64(transaction.serialize());
}

export async function signTransaction(
  serializedTxBase64: string,
  wallet: SignTransactionWallet,
): Promise<VersionedTransaction> {
  const transaction = deserializeTransaction(serializedTxBase64);
  return wallet.signTransaction(transaction);
}

export async function signAndExecuteTransaction({
  action,
  executeSignedTransaction,
  serializedTxBase64,
  wallet,
}: {
  action: TransactionAction;
  executeSignedTransaction: ExecuteSignedTransaction;
  serializedTxBase64: string;
  wallet: SignTransactionWallet;
}): Promise<ExecuteTransactionResponse> {
  const transaction = await signTransaction(serializedTxBase64, wallet);
  return executeSignedTransaction({ action, transaction });
}
