import { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';

const ETP_TOKEN_ADDRESS = '0x450E38996db6fa814C79eEAd631cF389D74CA10D';
const BSC_CHAIN_ID = 56;
const BSC_CHAIN_ID_HEX = '0x38';

const ERC20_ABI = [
  'function balanceOf(address owner) view returns (uint256)',
  'function decimals() view returns (uint8)',
  'function symbol() view returns (string)',
  'function name() view returns (string)',
  'function transfer(address to, uint256 amount) returns (bool)',
  'function approve(address spender, uint256 amount) returns (bool)',
  'function allowance(address owner, address spender) view returns (uint256)',
  'event Transfer(address indexed from, address indexed to, uint256 value)'
];

const BSC_NETWORK = {
  chainId: BSC_CHAIN_ID_HEX,
  chainName: 'BNB Smart Chain',
  rpcUrls: ['https://bsc-dataseed.bnbchain.org'],
  nativeCurrency: {
    name: 'BNB',
    symbol: 'BNB',
    decimals: 18
  },
  blockExplorerUrls: ['https://bscscan.com']
};

export const useWallet = () => {
  const [account, setAccount] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState(null);
  const [etpBalance, setEtpBalance] = useState('0');
  const [bnbBalance, setBnbBalance] = useState('0');
  const [walletProvider, setWalletProvider] = useState(null);

  const detectWalletProvider = useCallback(() => {
    if (typeof window === 'undefined') return null;
    
    // Check for Trust Wallet
    if (window.trustwallet) {
      return { provider: window.trustwallet, name: 'Trust Wallet' };
    }
    
    // Check for MetaMask
    if (window.ethereum?.isMetaMask) {
      return { provider: window.ethereum, name: 'MetaMask' };
    }
    
    // Generic ethereum provider
    if (window.ethereum) {
      return { provider: window.ethereum, name: 'Wallet' };
    }
    
    return null;
  }, []);

  const switchToBSC = useCallback(async (ethereumProvider) => {
    try {
      await ethereumProvider.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: BSC_CHAIN_ID_HEX }]
      });
      return true;
    } catch (switchError) {
      if (switchError.code === 4902) {
        try {
          await ethereumProvider.request({
            method: 'wallet_addEthereumChain',
            params: [BSC_NETWORK]
          });
          return true;
        } catch (addError) {
          console.error('Failed to add BSC network:', addError);
          return false;
        }
      }
      console.error('Failed to switch to BSC:', switchError);
      return false;
    }
  }, []);

  const fetchBalances = useCallback(async (address, web3Provider) => {
    if (!address || !web3Provider) return;

    try {
      // Fetch BNB balance
      const bnbBal = await web3Provider.getBalance(address);
      setBnbBalance(ethers.formatEther(bnbBal));

      // Fetch ETP balance
      try {
        const tokenContract = new ethers.Contract(ETP_TOKEN_ADDRESS, ERC20_ABI, web3Provider);
        const etpBal = await tokenContract.balanceOf(address);
        const decimals = await tokenContract.decimals();
        setEtpBalance(ethers.formatUnits(etpBal, decimals));
      } catch (tokenError) {
        console.warn('ETP token contract not found or error:', tokenError);
        setEtpBalance('0');
      }
    } catch (err) {
      console.error('Error fetching balances:', err);
    }
  }, []);

  const connectWallet = useCallback(async () => {
    setIsConnecting(true);
    setError(null);

    try {
      const walletInfo = detectWalletProvider();
      
      if (!walletInfo) {
        throw new Error('No wallet detected. Please install MetaMask or Trust Wallet.');
      }

      const ethereumProvider = walletInfo.provider;
      setWalletProvider(walletInfo.name);

      // Request accounts
      const accounts = await ethereumProvider.request({
        method: 'eth_requestAccounts'
      });

      if (!accounts || accounts.length === 0) {
        throw new Error('No accounts found');
      }

      // Create ethers provider
      const web3Provider = new ethers.BrowserProvider(ethereumProvider);
      const network = await web3Provider.getNetwork();
      
      // Check and switch to BSC if needed
      if (Number(network.chainId) !== BSC_CHAIN_ID) {
        const switched = await switchToBSC(ethereumProvider);
        if (!switched) {
          throw new Error('Please switch to BSC network manually');
        }
        // Re-create provider after network switch
        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      const web3Signer = await web3Provider.getSigner();
      const address = await web3Signer.getAddress();
      const updatedNetwork = await web3Provider.getNetwork();

      setProvider(web3Provider);
      setSigner(web3Signer);
      setAccount(address);
      setChainId(Number(updatedNetwork.chainId));
      setIsConnected(true);

      // Fetch initial balances
      await fetchBalances(address, web3Provider);

      // Set up event listeners
      ethereumProvider.on('accountsChanged', handleAccountsChanged);
      ethereumProvider.on('chainChanged', () => window.location.reload());

      return { address, provider: walletInfo.name };
    } catch (err) {
      console.error('Connection error:', err);
      setError(err.message);
      setIsConnected(false);
      return null;
    } finally {
      setIsConnecting(false);
    }
  }, [detectWalletProvider, switchToBSC, fetchBalances]);

  const handleAccountsChanged = useCallback((accounts) => {
    if (accounts.length === 0) {
      disconnectWallet();
    } else {
      setAccount(accounts[0]);
      if (provider) {
        fetchBalances(accounts[0], provider);
      }
    }
  }, [provider, fetchBalances]);

  const disconnectWallet = useCallback(() => {
    const walletInfo = detectWalletProvider();
    if (walletInfo?.provider) {
      walletInfo.provider.removeListener?.('accountsChanged', handleAccountsChanged);
    }
    
    setAccount(null);
    setProvider(null);
    setSigner(null);
    setChainId(null);
    setIsConnected(false);
    setEtpBalance('0');
    setBnbBalance('0');
    setWalletProvider(null);
    setError(null);
  }, [detectWalletProvider, handleAccountsChanged]);

  const refreshBalances = useCallback(async () => {
    if (account && provider) {
      await fetchBalances(account, provider);
    }
  }, [account, provider, fetchBalances]);

  // Auto-connect if previously connected
  useEffect(() => {
    const autoConnect = async () => {
      const walletInfo = detectWalletProvider();
      if (walletInfo?.provider) {
        try {
          const accounts = await walletInfo.provider.request({ method: 'eth_accounts' });
          if (accounts && accounts.length > 0) {
            connectWallet();
          }
        } catch (err) {
          console.log('Auto-connect check failed:', err);
        }
      }
    };

    autoConnect();
  }, []);

  return {
    account,
    provider,
    signer,
    chainId,
    isConnected,
    isConnecting,
    error,
    etpBalance,
    bnbBalance,
    walletProvider,
    connectWallet,
    disconnectWallet,
    refreshBalances,
    ETP_TOKEN_ADDRESS,
    BSC_CHAIN_ID
  };
};

export default useWallet;
