import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { useAccount, useWalletClient } from 'wagmi';
import Safe, { EthersAdapter } from '@safe-global/protocol-kit';
import SafeApiKit from '@safe-global/api-kit';
import { ethers } from 'ethers';
import type { SafeInfo, TransactionProposal } from '../types/safe';

interface SafeContextType {
  safeInfo: SafeInfo | null;
  safeSdk: Safe | null;
  safeService: SafeApiKit | null;
  loading: boolean;
  error: string | null;
  connectSafe: (safeAddress: string) => Promise<void>;
  disconnectSafe: () => void;
  pendingTransactions: TransactionProposal[];
  setPendingTransactions: React.Dispatch<React.SetStateAction<TransactionProposal[]>>;
}

const SafeContext = createContext<SafeContextType | undefined>(undefined);

export const SafeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { address, chain } = useAccount();
  const { data: walletClient } = useWalletClient();

  const [safeInfo, setSafeInfo] = useState<SafeInfo | null>(null);
  const [safeSdk, setSafeSdk] = useState<Safe | null>(null);
  const [safeService, setSafeService] = useState<SafeApiKit | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingTransactions, setPendingTransactions] = useState<TransactionProposal[]>([]);

  const connectSafe = useCallback(async (safeAddress: string) => {
    if (!address || !walletClient || !chain) {
      setError('Please connect your wallet first');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const provider = new ethers.BrowserProvider(walletClient as any);
      const signer = await provider.getSigner();

      const ethAdapter = new EthersAdapter({
        ethers,
        signerOrProvider: signer,
      });

      const safe = await Safe.create({
        ethAdapter,
        safeAddress,
      });

      const threshold = await safe.getThreshold();
      const owners = await safe.getOwners();
      const nonce = await safe.getNonce();

      const txServiceUrl = getTransactionServiceUrl(chain.id);
      const apiKit = new SafeApiKit({
        txServiceUrl,
        ethAdapter,
      });

      setSafeSdk(safe);
      setSafeService(apiKit);
      setSafeInfo({
        address: safeAddress,
        chainId: chain.id,
        threshold,
        owners,
        nonce,
      });

      localStorage.setItem('connectedSafeAddress', safeAddress);
    } catch (err) {
      console.error('Error connecting to Safe:', err);
      setError(err instanceof Error ? err.message : 'Failed to connect to Safe');
    } finally {
      setLoading(false);
    }
  }, [address, walletClient, chain]);

  const disconnectSafe = useCallback(() => {
    setSafeInfo(null);
    setSafeSdk(null);
    setSafeService(null);
    setPendingTransactions([]);
    localStorage.removeItem('connectedSafeAddress');
  }, []);

  useEffect(() => {
    const savedSafeAddress = localStorage.getItem('connectedSafeAddress');
    if (savedSafeAddress && address && walletClient && chain) {
      connectSafe(savedSafeAddress);
    }
  }, [address, walletClient, chain]);

  return (
    <SafeContext.Provider
      value={{
        safeInfo,
        safeSdk,
        safeService,
        loading,
        error,
        connectSafe,
        disconnectSafe,
        pendingTransactions,
        setPendingTransactions,
      }}
    >
      {children}
    </SafeContext.Provider>
  );
};

export const useSafe = () => {
  const context = useContext(SafeContext);
  if (context === undefined) {
    throw new Error('useSafe must be used within a SafeProvider');
  }
  return context;
};

function getTransactionServiceUrl(chainId: number): string {
  const serviceUrls: Record<number, string> = {
    1: 'https://safe-transaction-mainnet.safe.global',
    5: 'https://safe-transaction-goerli.safe.global',
    11155111: 'https://safe-transaction-sepolia.safe.global',
    100: 'https://safe-transaction-gnosis-chain.safe.global',
    137: 'https://safe-transaction-polygon.safe.global',
  };

  return serviceUrls[chainId] || serviceUrls[1];
}
