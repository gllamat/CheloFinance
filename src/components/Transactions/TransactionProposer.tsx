import { useState } from 'react';
import { useAccount } from 'wagmi';
import { useSafe } from '../../contexts/SafeContext';
import { TransactionType } from '../../types/safe';
import { ArrowRight, Loader2, CheckCircle } from 'lucide-react';
import { ethers } from 'ethers';

const TransactionProposer = () => {
  const { address } = useAccount();
  const { safeInfo, safeSdk, pendingTransactions, setPendingTransactions } = useSafe();

  const [transactionType, setTransactionType] = useState<TransactionType>(
    TransactionType.NFT_FOR_PAYMENT
  );
  const [nftAddress, setNftAddress] = useState('');
  const [tokenId, setTokenId] = useState('');
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentToken, setPaymentToken] = useState('0x0000000000000000000000000000000000000000');
  const [counterparty, setCounterparty] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address || !safeSdk || !safeInfo) return;

    setLoading(true);
    setSuccess(false);

    try {
      const transaction = await createSafeTransaction();

      const safeTxHash = await safeSdk.getTransactionHash(transaction);
      const signature = await safeSdk.signTransactionHash(safeTxHash);

      const newProposal = {
        id: safeTxHash,
        type: transactionType,
        nft: {
          tokenAddress: nftAddress,
          tokenId: tokenId,
        },
        paymentAmount,
        paymentToken,
        counterparty,
        proposer: address,
        signatures: [signature.data],
        executed: false,
        createdAt: Date.now(),
        safeTxHash,
      };

      setPendingTransactions([...pendingTransactions, newProposal]);

      setSuccess(true);
      setTimeout(() => {
        resetForm();
        setSuccess(false);
      }, 2000);
    } catch (error) {
      console.error('Error proposing transaction:', error);
      alert('Failed to propose transaction. See console for details.');
    } finally {
      setLoading(false);
    }
  };

  const createSafeTransaction = async () => {
    if (!safeSdk || !safeInfo) throw new Error('Safe not initialized');

    let txData: string;
    let to: string;
    let value: string;

    if (transactionType === TransactionType.NFT_FOR_PAYMENT) {
      // Transfer NFT from Safe to counterparty
      const erc721Interface = new ethers.Interface([
        'function safeTransferFrom(address from, address to, uint256 tokenId)',
      ]);

      txData = erc721Interface.encodeFunctionData('safeTransferFrom', [
        safeInfo.address,
        counterparty,
        tokenId,
      ]);

      to = nftAddress;
      value = '0';
    } else {
      // Payment for NFT - Send ETH or ERC20 to counterparty
      if (paymentToken === '0x0000000000000000000000000000000000000000') {
        // ETH payment
        to = counterparty;
        value = ethers.parseEther(paymentAmount).toString();
        txData = '0x';
      } else {
        // ERC20 payment
        const erc20Interface = new ethers.Interface([
          'function transfer(address to, uint256 amount)',
        ]);

        txData = erc20Interface.encodeFunctionData('transfer', [
          counterparty,
          ethers.parseUnits(paymentAmount, 18), // Assuming 18 decimals
        ]);

        to = paymentToken;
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

  const resetForm = () => {
    setNftAddress('');
    setTokenId('');
    setPaymentAmount('');
    setCounterparty('');
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">
        Propose New Transaction
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Transaction Type
          </label>
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setTransactionType(TransactionType.NFT_FOR_PAYMENT)}
              className={`p-4 rounded-lg border-2 transition-all ${
                transactionType === TransactionType.NFT_FOR_PAYMENT
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                  : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'
              }`}
            >
              <div className="text-center">
                <div className="font-semibold text-gray-900 dark:text-white mb-1">
                  Send NFT
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  Safe sends NFT for payment
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setTransactionType(TransactionType.PAYMENT_FOR_NFT)}
              className={`p-4 rounded-lg border-2 transition-all ${
                transactionType === TransactionType.PAYMENT_FOR_NFT
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                  : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'
              }`}
            >
              <div className="text-center">
                <div className="font-semibold text-gray-900 dark:text-white mb-1">
                  Send Payment
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  Safe sends payment for NFT
                </div>
              </div>
            </button>
          </div>
        </div>

        <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg space-y-4">
          <h3 className="font-semibold text-gray-900 dark:text-white">NFT Details</h3>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              NFT Contract Address
            </label>
            <input
              type="text"
              value={nftAddress}
              onChange={(e) => setNftAddress(e.target.value)}
              placeholder="0x..."
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Token ID
            </label>
            <input
              type="text"
              value={tokenId}
              onChange={(e) => setTokenId(e.target.value)}
              placeholder="1234"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
              required
            />
          </div>
        </div>

        <div className="flex items-center justify-center py-2">
          <ArrowRight className="w-6 h-6 text-gray-400" />
        </div>

        <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg space-y-4">
          <h3 className="font-semibold text-gray-900 dark:text-white">Payment Details</h3>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Payment Amount
            </label>
            <input
              type="text"
              value={paymentAmount}
              onChange={(e) => setPaymentAmount(e.target.value)}
              placeholder="1.5"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Payment Token
            </label>
            <select
              value={paymentToken}
              onChange={(e) => setPaymentToken(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
            >
              <option value="0x0000000000000000000000000000000000000000">ETH</option>
              <option value="0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48">USDC</option>
              <option value="0xdAC17F958D2ee523a2206206994597C13D831ec7">USDT</option>
              <option value="0x6B175474E89094C44Da98b954EedeAC495271d0F">DAI</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Counterparty Address
          </label>
          <input
            type="text"
            value={counterparty}
            onChange={(e) => setCounterparty(e.target.value)}
            placeholder="0x..."
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
            required
          />
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            The address that will {transactionType === TransactionType.NFT_FOR_PAYMENT ? 'receive the NFT' : 'send the NFT'}
          </p>
        </div>

        <button
          type="submit"
          disabled={loading || success}
          className="w-full px-6 py-3 bg-primary-600 hover:bg-primary-700 disabled:bg-gray-400 text-white font-medium rounded-lg transition-colors flex items-center justify-center space-x-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Proposing Transaction...</span>
            </>
          ) : success ? (
            <>
              <CheckCircle className="w-5 h-5" />
              <span>Transaction Proposed!</span>
            </>
          ) : (
            <span>Propose Transaction</span>
          )}
        </button>
      </form>
    </div>
  );
};

export default TransactionProposer;
