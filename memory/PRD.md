# EtherPulse (ETP) - Product Requirements Document

## Original Problem Statement
Create a webapp for Crypto coin Named EtherPulse (ETP). Symbol ETP, It should be wallet based with ETP wallet functionality. Can be connected to Trust Wallet and MetaMask. Users can purchase coin using Trustwallet and MetaMask balance and same as Sell.

## User Choices
- **Wallet Integration**: Both MetaMask and Trust Wallet
- **Network**: Binance Smart Chain (BSC)
- **Token Contract**: 0x450E38996db6fa814C79eEAd631cF389D74CA10D
- **Features**: Advanced + staking, rewards dashboard
- **Design Theme**: Dark crypto theme

## User Personas
1. **Crypto Traders**: Users who want to buy/sell ETP tokens quickly
2. **Stakers**: Users looking for passive income through staking rewards (12% APY)
3. **DeFi Enthusiasts**: Users familiar with Web3 wallets seeking new investment opportunities

## Core Requirements
- Multi-wallet support (MetaMask, Trust Wallet) on BSC network
- Token trading (buy/sell ETP with BNB)
- Staking functionality with 12% APY
- Real-time rewards dashboard
- Transaction history with filtering
- Portfolio tracking with price charts
- Dark theme with glassmorphism design

## Architecture

### Backend (FastAPI + MongoDB)
- **server.py**: Main API with endpoints for:
  - Wallet connection/verification
  - Transaction recording
  - Staking management
  - Rewards calculation
  - Balance caching
  - Platform statistics

### Frontend (React + Tailwind CSS + shadcn/ui)
- **Pages**:
  - Landing: Hero section with wallet connect CTA
  - Dashboard: Portfolio overview, balances, quick actions
  - Trade: Buy/Sell ETP interface
  - Staking: Stake/Unstake tokens
  - Rewards: Claim staking rewards
  - History: Transaction history with filters

## What's Been Implemented (Jan 2026)
- ✅ Full backend API with all endpoints
- ✅ Wallet connection hook (MetaMask/Trust Wallet)
- ✅ BSC network auto-switch functionality
- ✅ Landing page with hero, features, stats
- ✅ Dashboard with portfolio charts and balances
- ✅ Trade page with buy/sell tabs
- ✅ Staking page with stake/unstake
- ✅ Rewards page with claim functionality
- ✅ History page with filters
- ✅ Dark crypto theme with glassmorphism
- ✅ Responsive design (mobile bottom nav)
- ✅ 404 error page
- ✅ Real-time reward calculation

## MOCKED Components
- **Trading**: Token swaps are simulated (not connected to real DEX like PancakeSwap)
- **Price Data**: ETP price is mock-generated for charts
- **Staking Rewards**: Calculated locally based on 12% APY formula

## Prioritized Backlog

### P0 (Critical for Launch)
- [ ] Integrate with real DEX (PancakeSwap) for actual token swaps
- [ ] Smart contract deployment for staking

### P1 (Important)
- [ ] Real-time price feed integration (e.g., CoinGecko API)
- [ ] Push notifications for transaction confirmations
- [ ] Wallet analytics dashboard

### P2 (Nice to Have)
- [ ] Multi-language support
- [ ] Dark/Light theme toggle
- [ ] NFT integration
- [ ] Referral program

## Next Tasks
1. Deploy ETP staking smart contract on BSC
2. Integrate PancakeSwap SDK for real token swaps
3. Add price feed API for live ETP/BNB rates
4. Implement proper token approval flow
5. Add gas estimation for transactions
