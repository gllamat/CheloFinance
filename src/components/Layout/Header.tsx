import { ConnectButton } from '@rainbow-me/rainbowkit';
import { Wallet } from 'lucide-react';
import { useSafe } from '../../contexts/SafeContext';

const Header = () => {
  const { disconnectSafe, safeInfo } = useSafe();

  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Wallet className="w-8 h-8 text-primary-600 dark:text-primary-400" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Chelo Finance
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Gnosis Safe NFT Multisig
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {safeInfo && (
              <button
                onClick={disconnectSafe}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600 rounded-lg transition-colors"
              >
                Disconnect Safe
              </button>
            )}
            <ConnectButton />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
