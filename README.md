# Chelo Finance
## Finance Enhancement for Local Currencies

Chelo is a DeFI platform that allows local currencies to provide financial services to the Small and Medium Enterprises (SMEs or SMBs). It is built on top of Local Stablecoins and it allows the members of a community to activly participate in creating financial reslience to the local businesses.

Local currencies have been in the mind of people for a long time. Still, they have never been able to unleash their true potential, which is promoting the circular economy of local communities (e.g., Bristol pound, which failed in the current iteration). The circular economy not only means that more money stays locally, which is a great benefit in a globalise, big corp. world, but also that local businesses that serve the community become more resilient to global shocks (e.g., Covid). In Chelo, we want to make Local Currencies thrive by helping them provide financial solutions to real needs with the potential to disrupt local economies and the financial industry.

Additionaly, SMEs have a strong need for coverage, competitive cost, and non-collateralised financial solutions in order to become more resilient, and we believe that the knowledge, financial strength, and behaviour of strong communities is highly underexploited for that purpose. For us, that the best way to achieve SME resilience is by empowering the circular economy of a community, with the addition of a credit multiplier.

Local Currencies projects can be enhanced with Chelo's first three products from our **Community Finance Model**: (i) **Community Lending**: we have structured a unique product that can deliver competitive rates without the need of collateral, (ii) **Community Equity**: by sharing profits, and (iii) **Community Support**: instead of paying high transaction fees to banks, give the option to donate them to local charities and artistic projects.

## Gnosis Safe Multisig UI

This repository now includes a comprehensive web application for managing Gnosis Safe multisig transactions, specifically designed for NFT swaps versus payment transactions.

### Features

- 🔐 Connect to any Gnosis Safe wallet
- 🎨 Propose NFT swap transactions
- 💰 Support for ETH and multiple ERC20 tokens (USDC, USDT, DAI)
- ✍️ Multi-signature collection and management
- ⚡ Execute transactions once threshold is met
- 🌐 Multi-chain support (Ethereum, Sepolia, Gnosis Chain, Polygon)

### Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure WalletConnect:**
   - Get a free project ID from [WalletConnect Cloud](https://cloud.walletconnect.com)
   - Update `src/config/wagmi.ts` with your project ID

3. **Start development server:**
   ```bash
   npm run dev
   ```

4. **Open your browser:**
   Navigate to `http://localhost:3000`

### Documentation

For detailed documentation on the Gnosis Safe Multisig UI, see [GNOSIS_SAFE_UI_README.md](./GNOSIS_SAFE_UI_README.md)

### Tech Stack

- React 18 + TypeScript
- Vite for fast development
- Gnosis Safe SDK for Safe interactions
- wagmi + viem for Web3 connectivity
- RainbowKit for wallet connection
- Tailwind CSS for styling
