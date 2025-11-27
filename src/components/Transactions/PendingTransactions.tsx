import { useState } from 'react';
import { useAccount } from 'wagmi';
import { useSafe } from '../../contexts/SafeContext';
import { TransactionType } from '../../types/safe';
import { Clock, CheckCircle, ArrowRight, FileText, Loader2 } from 'lucide-react';
import { ethers } from 'ethers';

const PendingTransactions = () => {
  const { address } = useAccount();
  const { safeInfo, safeSdk, pendingTransactions, setPendingTransactions } = useSafe();
  const [signingTxId, setSigningTxId] = useState<string | null>(null);
  const [executingTxId, setExecutingTxId] = useState<string | null>(null);

  const handleSign = async (txId: string) => {
    if (!address || !safeSdk || !safeInfo) return;

    setSigningTxId(txId);

    try {
      const transaction = pendingTransactions.find((tx) => tx.id === txId);
      if (!transaction || !transaction.safeTxHash) return;

      const signature = await safeSdk.signTransactionHash(transaction.safeTxHash);

      setPendingTransactions(
        pendingTransactions.map((tx) =>
          tx.id === txId
            ? { ...tx, signatures: [...tx.signatures, signature.data] }
            : tx
        )
      );
    } catch (error) {
      console.error('Error signing transaction:', error);
      alert('Failed to sign transaction. See console for details.');
    } finally {
      setSigningTxId(null);
    }
  };

  const handleExecute = async (txId: string) => {
    if (!address || !safeSdk || !safeInfo) return;

    setExecutingTxId(txId);

    try {
      const transaction = pendingTransactions.find((tx) => tx.id === txId);
      if (!transaction) return;

      const safeTransaction = await createSafeTransaction(transaction);

      const executeTxResponse = await safeSdk.executeTransaction(safeTransaction);
      await executeTxResponse.transactionResponse?.wait();

      setPendingTransactions(
        pendingTransactions.map((tx) =>
          tx.id === txId ? { ...tx, executed: true } : tx
        )
      );

      alert('Transaction executed successfully!');
    } catch (error) {
      console.error('Error executing transaction:', error);
      alert('Failed to execute transaction. See console for details.');
    } finally {
      setExecutingTxId(null);
    }
  };

  const createSafeTransaction = async (transaction: any) => {
    if (!safeSdk || !safeInfo) throw new Error('Safe not initialized');

    let txData: string;
    let to: string;
    let value: string;

    if (transaction.type === TransactionType.NFT_FOR_PAYMENT) {
      const erc721Interface = new ethers.Interface([
        'function safeTransferFrom(address from, address to, uint256 tokenId)',
      ]);

      txData = erc721Interface.encodeFunctionData('safeTransferFrom', [
        safeInfo.address,
        transaction.counterparty,
        transaction.nft.tokenId,
      ]);

      to = transaction.nft.tokenAddress;
      value = '0';
    } else {
      if (transaction.paymentToken === '0x0000000000000000000000000000000000000000') {
        to = transaction.counterparty;
        value = ethers.parseEther(transaction.paymentAmount).toString();
        txData = '0x';
      } else {
        const erc20Interface = new ethers.Interface([
          'function transfer(address to, uint256 amount)',
        ]);

        txData = erc20Interface.encodeFunctionData('transfer', [
          transaction.counterparty,
          ethers.parseUnits(transaction.paymentAmount, 18),
        ]);

        to = transaction.paymentToken;
        value = '0';
      }
    }

    const safeTransaction = await safeSdk.createTransaction({
      transactions: [{
        to,
        data: txData,
        value,
      }],
    });

    return safeTransaction;
  };

  const canSign = (transaction: any) => {
    if (!address || !safeInfo) return false;
    const isOwner = safeInfo.owners.includes(address);
    const hasNotSigned = !transaction.signatures.some((sig: string) =>
      sig.includes(address.slice(2))
    );
    return isOwner && hasNotSigned && !transaction.executed;
  };

  const canExecute = (transaction: any) => {
    if (!safeInfo) return false;
    return transaction.signatures.length >= safeInfo.threshold && !transaction.executed;
  };

  const getTokenSymbol = (tokenAddress: string) => {
    const tokens: Record<string, string> = {
      '0x0000000000000000000000000000000000000000': 'ETH',
      '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48': 'USDC',
      '0xdAC17F958D2ee523a2206206994597C13D831ec7': 'USDT',
      '0x6B175474E89094C44Da98b954EedeAC495271d0F': 'DAI',
    };
    return tokens[tokenAddress] || 'TOKEN';
  };

  if (pendingTransactions.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-12 text-center max-w-3xl mx-auto">
        <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          No Pending Transactions
        </h3>
        <p className="text-gray-500 dark:text-gray-400">
          Propose a new transaction to get started
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 max-w-4xl mx-auto">
      {pendingTransactions.map((transaction) => (
        <div
          key={transaction.id}
          className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6"
        >
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="flex items-center space-x-2 mb-2">
                {transaction.executed ? (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                ) : (
                  <Clock className="w-5 h-5 text-yellow-500" />
                )}
                <span
                  className={`font-semibold ${
                    transaction.executed
                      ? 'text-green-600 dark:text-green-400'
                      : 'text-yellow-600 dark:text-yellow-400'
                  }`}
                >
                  {transaction.executed ? 'Executed' : 'Pending'}
                </span>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Proposed by: {transaction.proposer.slice(0, 6)}...{transaction.proposer.slice(-4)}
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500">
                {new Date(transaction.createdAt).toLocaleString()}
              </p>
            </div>

            <div className="text-right">
              <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                Signatures
              </div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {transaction.signatures.length} / {safeInfo?.threshold}
              </div>
            </div>
          </div>

          <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 mb-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              <div>
                <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                  {transaction.type === TransactionType.NFT_FOR_PAYMENT ? 'Sending' : 'Receiving'}
                </div>
                <div className="font-semibold text-gray-900 dark:text-white">
                  NFT #{transaction.nft.tokenId}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400 font-mono">
                  {transaction.nft.tokenAddress.slice(0, 10)}...
                </div>
              </div>

              <div className="flex justify-center">
                <ArrowRight className="w-6 h-6 text-gray-400" />
              </div>

              <div>
                <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                  {transaction.type === TransactionType.NFT_FOR_PAYMENT ? 'Receiving' : 'Sending'}
                </div>
                <div className="font-semibold text-gray-900 dark:text-white">
                  {transaction.paymentAmount} {getTokenSymbol(transaction.paymentToken)}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  To: {transaction.counterparty.slice(0, 6)}...{transaction.counterparty.slice(-4)}
                </div>
              </div>
            </div>
          </div>

          {!transaction.executed && (
            <div className="flex space-x-3">
              {canSign(transaction) && (
                <button
                  onClick={() => handleSign(transaction.id)}
                  disabled={signingTxId === transaction.id}
                  className="flex-1 px-4 py-2 bg-primary-600 hover:bg-primary-700 disabled:bg-gray-400 text-white font-medium rounded-lg transition-colors flex items-center justify-center space-x-2"
                >
                  {signingTxId === transaction.id ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Signing...</span>
                    </>
                  ) : (
                    <span>Sign Transaction</span>
                  )}
                </button>
              )}

              {canExecute(transaction) && (
                <button
                  onClick={() => handleExecute(transaction.id)}
                  disabled={executingTxId === transaction.id}
                  className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-medium rounded-lg transition-colors flex items-center justify-center space-x-2"
                >
                  {executingTxId === transaction.id ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Executing...</span>
                    </>
                  ) : (
                    <span>Execute Transaction</span>
                  )}
                </button>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default PendingTransactions;
