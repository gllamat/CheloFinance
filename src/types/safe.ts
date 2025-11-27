export interface SafeInfo {
  address: string;
  chainId: number;
  threshold: number;
  owners: string[];
  nonce: number;
}

export interface NFTAsset {
  tokenAddress: string;
  tokenId: string;
  name?: string;
  imageUrl?: string;
  collectionName?: string;
}

export enum TransactionType {
  NFT_FOR_PAYMENT = 'NFT_FOR_PAYMENT',
  PAYMENT_FOR_NFT = 'PAYMENT_FOR_NFT',
}

export interface TransactionProposal {
  id: string;
  type: TransactionType;
  nft: NFTAsset;
  paymentAmount: string;
  paymentToken: string; // Address of ERC20 token or 0x0 for ETH
  counterparty: string;
  proposer: string;
  signatures: string[];
  executed: boolean;
  createdAt: number;
  safeTxHash?: string;
}

export interface SafeTransaction {
  to: string;
  value: string;
  data: string;
  operation: number;
  safeTxGas: string;
  baseGas: string;
  gasPrice: string;
  gasToken: string;
  refundReceiver: string;
  nonce: number;
}
