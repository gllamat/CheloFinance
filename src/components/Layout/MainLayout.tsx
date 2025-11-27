import { useState } from 'react';
import Header from './Header';
import SafeConnect from '../Safe/SafeConnect';
import TransactionProposer from '../Transactions/TransactionProposer';
import PendingTransactions from '../Transactions/PendingTransactions';
import { useSafe } from '../../contexts/SafeContext';

const MainLayout = () => {
  const { safeInfo } = useSafe();
  const [activeTab, setActiveTab] = useState<'propose' | 'pending'>('propose');

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <Header />

      <main className="container mx-auto px-4 py-8">
        {!safeInfo ? (
          <div className="max-w-2xl mx-auto">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
              <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
                Welcome to Chelo Finance Multisig
              </h2>
              <p className="text-gray-600 dark:text-gray-300 mb-6">
                Connect your wallet and enter your Gnosis Safe address to start proposing
                NFT swap transactions.
              </p>
              <SafeConnect />
            </div>
          </div>
        ) : (
          <>
            <div className="mb-8">
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                <h2 className="text-xl font-bold mb-2 text-gray-900 dark:text-white">
                  Connected Safe
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Address:</span>
                    <p className="font-mono text-gray-900 dark:text-white break-all">
                      {safeInfo.address}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Threshold:</span>
                    <p className="text-gray-900 dark:text-white">
                      {safeInfo.threshold} of {safeInfo.owners.length}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Chain ID:</span>
                    <p className="text-gray-900 dark:text-white">{safeInfo.chainId}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mb-6">
              <div className="border-b border-gray-200 dark:border-gray-700">
                <nav className="-mb-px flex space-x-8">
                  <button
                    onClick={() => setActiveTab('propose')}
                    className={`
                      py-4 px-1 border-b-2 font-medium text-sm
                      ${activeTab === 'propose'
                        ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                      }
                    `}
                  >
                    Propose Transaction
                  </button>
                  <button
                    onClick={() => setActiveTab('pending')}
                    className={`
                      py-4 px-1 border-b-2 font-medium text-sm
                      ${activeTab === 'pending'
                        ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                      }
                    `}
                  >
                    Pending Transactions
                  </button>
                </nav>
              </div>
            </div>

            {activeTab === 'propose' ? (
              <TransactionProposer />
            ) : (
              <PendingTransactions />
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default MainLayout;
