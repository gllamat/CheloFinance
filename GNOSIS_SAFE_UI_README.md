# Gnosis Safe Multisig UI for NFT Transactions

A comprehensive web application for managing Gnosis Safe multisig transactions specifically designed for NFT swaps versus payment.

## Features

- 🔐 **Gnosis Safe Integration**: Connect to any Gnosis Safe wallet
- 🎨 **NFT Transaction Proposals**: Propose transactions for NFT swaps
- 💰 **Multiple Payment Options**: Support for ETH, USDC, USDT, and DAI
- ✍️ **Multi-Signature Support**: Collect signatures from multiple Safe owners
- ⚡ **Transaction Execution**: Execute transactions once threshold is met
- 🌐 **Multi-Chain Support**: Works on Ethereum, Sepolia, Gnosis Chain, and Polygon

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn
- A Gnosis Safe wallet address
- MetaMask or another Web3 wallet

### Installation

1. Install dependencies:
```bash
npm install
```

2. Configure WalletConnect Project ID:
   - Get a project ID from [WalletConnect Cloud](https://cloud.walletconnect.com)
   - Update `src/config/wagmi.ts` with your project ID

3. Start the development server:
```bash
npm run dev
```

The application will open at `http://localhost:3000`

## How to Use

### 1. Connect Your Wallet

Click "Connect Wallet" in the header and connect with MetaMask or another Web3 wallet.

### 2. Connect to Your Safe

Enter your Gnosis Safe address in the connection form. The app will:
- Verify the Safe exists
- Load Safe owners and threshold
- Display Safe information

### 3. Propose a Transaction

Navigate to the "Propose Transaction" tab and:

#### For "Send NFT" (Safe sends NFT for payment):
- Select "Send NFT" transaction type
- Enter the NFT contract address
- Enter the token ID
- Specify payment amount and token (ETH, USDC, USDT, or DAI)
- Enter the counterparty address (who receives the NFT)

#### For "Send Payment" (Safe sends payment for NFT):
- Select "Send Payment" transaction type
- Enter the NFT contract address and token ID
- Specify payment amount and token
- Enter the counterparty address (who sends the NFT)

### 4. Sign Transactions

Go to "Pending Transactions" tab to:
- View all proposed transactions
- See signature count vs threshold
- Sign transactions if you're an owner
- Execute transactions once threshold is met

### 5. Execute Transactions

Once enough signatures are collected (meeting the Safe's threshold):
- Click "Execute Transaction"
- Confirm in your wallet
- Wait for blockchain confirmation

## Transaction Types

### NFT for Payment
The Safe sends an NFT to a counterparty in exchange for payment. This creates a transaction that:
1. Transfers the NFT from the Safe to the counterparty
2. Expects payment to be sent separately (or handled off-chain)

### Payment for NFT
The Safe sends payment to acquire an NFT. This creates a transaction that:
1. Transfers ETH or ERC20 tokens from the Safe to the counterparty
2. Expects the NFT to be sent separately (or handled off-chain)

## Architecture

### Tech Stack
- **React 18** with TypeScript
- **Vite** for fast development
- **Tailwind CSS** for styling
- **Gnosis Safe SDK** for Safe interactions
- **wagmi** and **viem** for Web3 connectivity
- **RainbowKit** for wallet connection
- **ethers.js** for blockchain interactions

### Project Structure
```
src/
├── components/
│   ├── Layout/
│   │   ├── Header.tsx          # App header with wallet connection
│   │   └── MainLayout.tsx      # Main application layout
│   ├── Safe/
│   │   └── SafeConnect.tsx     # Safe connection component
│   └── Transactions/
│       ├── TransactionProposer.tsx   # Propose new transactions
│       └── PendingTransactions.tsx   # View and manage pending transactions
├── contexts/
│   └── SafeContext.tsx         # Safe state management
├── types/
│   └── safe.ts                 # TypeScript type definitions
├── config/
│   └── wagmi.ts                # Web3 configuration
├── App.tsx                     # Main app component
├── main.tsx                    # App entry point
└── index.css                   # Global styles
```

## Important Notes

### Security Considerations

1. **Transaction Verification**: Always verify transaction details before signing
2. **Safe Address**: Ensure you're connecting to the correct Safe address
3. **Counterparty Trust**: These transactions require trust with the counterparty
4. **Off-Chain Coordination**: NFT swaps typically require off-chain agreement

### Limitations

1. **Atomic Swaps**: This UI doesn't create atomic swaps. Both parties must execute their parts
2. **NFT Verification**: The app doesn't verify NFT ownership or metadata
3. **Token Decimals**: ERC20 tokens assume 18 decimals (customize for other tokens)
4. **Local Storage**: Transactions are stored locally and won't persist across devices

### Testnet Testing

We recommend testing on Sepolia testnet first:
1. Deploy a test Safe on Sepolia
2. Mint test NFTs
3. Test the full transaction flow
4. Verify all signatures and execution work correctly

## Supported Networks

- Ethereum Mainnet (Chain ID: 1)
- Sepolia Testnet (Chain ID: 11155111)
- Gnosis Chain (Chain ID: 100)
- Polygon (Chain ID: 137)

## Troubleshooting

### "Failed to connect to Safe"
- Verify the Safe address is correct
- Ensure you're on the correct network
- Check that your wallet is connected

### "Transaction failed"
- Ensure the Safe has sufficient balance
- Verify the Safe owns the NFT you're trying to send
- Check gas prices and limits
- Confirm all required signatures are collected

### Signatures not appearing
- Ensure you're an owner of the Safe
- Check that you haven't already signed
- Try disconnecting and reconnecting your wallet

## Development

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

### Linting
```bash
npm run lint
```

## Future Enhancements

Potential improvements for this application:
- [ ] NFT metadata fetching and display
- [ ] Atomic swap contracts integration
- [ ] Transaction history and analytics
- [ ] Email/Discord notifications for new proposals
- [ ] Support for ERC1155 tokens
- [ ] Customizable token decimal configuration
- [ ] Integration with Safe Transaction Service API
- [ ] Mobile-responsive improvements
- [ ] Dark/light theme toggle
- [ ] Export transaction history

## Contributing

This is part of the Chelo Finance project. For contributions:
1. Ensure code follows the existing style
2. Test thoroughly on testnet
3. Update documentation as needed

## License

See LICENSE file for details.

## Support

For issues or questions:
- Check the troubleshooting section
- Review Gnosis Safe documentation
- Open an issue in the repository
