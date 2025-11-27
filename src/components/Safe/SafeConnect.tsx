import { useState } from 'react';
import { useAccount } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useSafe } from '../../contexts/SafeContext';
import { Loader2, AlertCircle } from 'lucide-react';

const SafeConnect = () => {
  const { isConnected } = useAccount();
  const { connectSafe, loading, error } = useSafe();
  const [safeAddress, setSafeAddress] = useState('');

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!safeAddress) return;
    await connectSafe(safeAddress);
  };

  if (!isConnected) {
    return (
      <div className="text-center">
        <p className="mb-4 text-gray-600 dark:text-gray-300">
          Connect your wallet to get started
        </p>
        <ConnectButton />
      </div>
    );
  }

  return (
    <form onSubmit={handleConnect} className="space-y-4">
      <div>
        <label
          htmlFor="safeAddress"
          className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
        >
          Gnosis Safe Address
        </label>
        <input
          type="text"
          id="safeAddress"
          value={safeAddress}
          onChange={(e) => setSafeAddress(e.target.value)}
          placeholder="0x..."
          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
          disabled={loading}
        />
      </div>

      {error && (
        <div className="flex items-center space-x-2 text-red-600 dark:text-red-400 text-sm">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={loading || !safeAddress}
        className="w-full px-6 py-3 bg-primary-600 hover:bg-primary-700 disabled:bg-gray-400 text-white font-medium rounded-lg transition-colors flex items-center justify-center space-x-2"
      >
        {loading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>Connecting...</span>
          </>
        ) : (
          <span>Connect to Safe</span>
        )}
      </button>
    </form>
  );
};

export default SafeConnect;
