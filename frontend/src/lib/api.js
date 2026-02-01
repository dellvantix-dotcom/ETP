import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const api = axios.create({
  baseURL: API,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Wallet APIs
export const connectWalletApi = async (address, chainId, walletProvider) => {
  try {
    const response = await api.post('/wallet/connect', {
      address,
      chain_id: chainId,
      wallet_provider: walletProvider,
    });
    return response.data;
  } catch (error) {
    console.error('Connect wallet API error:', error);
    throw error;
  }
};

export const verifyWalletApi = async (address) => {
  try {
    const response = await api.get(`/wallet/${address}/verify`);
    return response.data;
  } catch (error) {
    console.error('Verify wallet API error:', error);
    throw error;
  }
};

export const disconnectWalletApi = async (address, chainId, walletProvider) => {
  try {
    const response = await api.post('/wallet/disconnect', {
      address,
      chain_id: chainId,
      wallet_provider: walletProvider,
    });
    return response.data;
  } catch (error) {
    console.error('Disconnect wallet API error:', error);
    throw error;
  }
};

// Transaction APIs
export const createTransactionApi = async (walletAddress, type, amount, tokenSymbol, txHash = null) => {
  try {
    const response = await api.post('/transaction', {
      wallet_address: walletAddress,
      transaction_type: type,
      amount: amount.toString(),
      token_symbol: tokenSymbol,
      tx_hash: txHash,
    });
    return response.data;
  } catch (error) {
    console.error('Create transaction API error:', error);
    throw error;
  }
};

export const getTransactionsApi = async (address, limit = 50) => {
  try {
    const response = await api.get(`/transactions/${address}?limit=${limit}`);
    return response.data;
  } catch (error) {
    console.error('Get transactions API error:', error);
    throw error;
  }
};

export const updateTransactionStatusApi = async (txId, status, txHash = null) => {
  try {
    const params = new URLSearchParams({ status });
    if (txHash) params.append('tx_hash', txHash);
    const response = await api.put(`/transaction/${txId}/status?${params}`);
    return response.data;
  } catch (error) {
    console.error('Update transaction status API error:', error);
    throw error;
  }
};

// Staking APIs
export const stakeTokensApi = async (walletAddress, amount) => {
  try {
    const response = await api.post('/staking/stake', {
      wallet_address: walletAddress,
      staked_amount: amount.toString(),
    });
    return response.data;
  } catch (error) {
    console.error('Stake tokens API error:', error);
    throw error;
  }
};

export const getStakingInfoApi = async (address) => {
  try {
    const response = await api.get(`/staking/${address}`);
    return response.data;
  } catch (error) {
    console.error('Get staking info API error:', error);
    throw error;
  }
};

export const unstakeTokensApi = async (walletAddress, amount) => {
  try {
    const response = await api.post('/staking/unstake', {
      wallet_address: walletAddress,
      staked_amount: amount.toString(),
    });
    return response.data;
  } catch (error) {
    console.error('Unstake tokens API error:', error);
    throw error;
  }
};

export const claimRewardsApi = async (walletAddress, amount) => {
  try {
    const response = await api.post('/staking/claim-rewards', {
      wallet_address: walletAddress,
      amount: amount.toString(),
    });
    return response.data;
  } catch (error) {
    console.error('Claim rewards API error:', error);
    throw error;
  }
};

// Balance APIs
export const updateBalanceCacheApi = async (walletAddress, etpBalance, bnbBalance) => {
  try {
    const response = await api.post('/balance/update', {
      wallet_address: walletAddress,
      etp_balance: etpBalance.toString(),
      bnb_balance: bnbBalance.toString(),
    });
    return response.data;
  } catch (error) {
    console.error('Update balance cache API error:', error);
    throw error;
  }
};

export const getCachedBalanceApi = async (address) => {
  try {
    const response = await api.get(`/balance/${address}`);
    return response.data;
  } catch (error) {
    console.error('Get cached balance API error:', error);
    throw error;
  }
};

// Stats API
export const getPlatformStatsApi = async () => {
  try {
    const response = await api.get('/stats');
    return response.data;
  } catch (error) {
    console.error('Get platform stats API error:', error);
    throw error;
  }
};

export default api;
