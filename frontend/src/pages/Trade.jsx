import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWalletContext } from '../context/WalletContext';
import { createTransactionApi } from '../lib/api';
import { motion } from 'framer-motion';
import { ethers } from 'ethers';
import { 
  ArrowDownUp,
  ArrowDown,
  Info,
  Loader2,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { toast } from 'sonner';
import Layout from '../components/Layout';

const ETP_TOKEN_ADDRESS = '0x450E38996db6fa814C79eEAd631cF389D74CA10D';
const MOCK_ETP_PRICE = 0.45; // Mock price in BNB

const Trade = () => {
  const navigate = useNavigate();
  const { 
    account, 
    isConnected, 
    signer,
    provider,
    etpBalance, 
    bnbBalance,
    refreshBalances
  } = useWalletContext();

  const [activeTab, setActiveTab] = useState('buy');
  const [amount, setAmount] = useState('');
  const [estimatedOutput, setEstimatedOutput] = useState('0');
  const [isLoading, setIsLoading] = useState(false);
  const [txStatus, setTxStatus] = useState(null); // null, 'pending', 'success', 'error'
  const [slippage, setSlippage] = useState('0.5');

  useEffect(() => {
    if (!isConnected) {
      navigate('/');
    }
  }, [isConnected, navigate]);

  useEffect(() => {
    if (!amount || parseFloat(amount) <= 0) {
      setEstimatedOutput('0');
      return;
    }

    const inputAmount = parseFloat(amount);
    if (activeTab === 'buy') {
      // BNB to ETP
      const output = inputAmount / MOCK_ETP_PRICE;
      setEstimatedOutput(output.toFixed(6));
    } else {
      // ETP to BNB
      const output = inputAmount * MOCK_ETP_PRICE;
      setEstimatedOutput(output.toFixed(6));
    }
  }, [amount, activeTab]);

  const handleMaxClick = () => {
    if (activeTab === 'buy') {
      // Leave some BNB for gas
      const maxBnb = Math.max(0, parseFloat(bnbBalance) - 0.01);
      setAmount(maxBnb.toFixed(6));
    } else {
      setAmount(etpBalance);
    }
  };

  const handleSwap = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    const inputAmount = parseFloat(amount);
    
    if (activeTab === 'buy' && inputAmount > parseFloat(bnbBalance)) {
      toast.error('Insufficient BNB balance');
      return;
    }
    
    if (activeTab === 'sell' && inputAmount > parseFloat(etpBalance)) {
      toast.error('Insufficient ETP balance');
      return;
    }

    setIsLoading(true);
    setTxStatus('pending');

    try {
      // In a real implementation, this would call the DEX contract
      // For demo, we'll simulate a transaction
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Record transaction in backend
      await createTransactionApi(
        account,
        activeTab,
        amount,
        activeTab === 'buy' ? 'ETP' : 'BNB'
      );

      setTxStatus('success');
      toast.success(`Successfully ${activeTab === 'buy' ? 'bought' : 'sold'} ${estimatedOutput} ${activeTab === 'buy' ? 'ETP' : 'BNB'}`);
      
      // Refresh balances
      await refreshBalances();
      
      // Reset form
      setAmount('');
      setEstimatedOutput('0');
      
      setTimeout(() => setTxStatus(null), 3000);
    } catch (error) {
      console.error('Swap error:', error);
      setTxStatus('error');
      toast.error('Transaction failed. Please try again.');
      setTimeout(() => setTxStatus(null), 3000);
    } finally {
      setIsLoading(false);
    }
  };

  const formatBalance = (bal) => {
    const num = parseFloat(bal);
    if (isNaN(num)) return '0.0000';
    return num.toFixed(4);
  };

  if (!isConnected) return null;

  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 lg:pb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="font-heading text-2xl md:text-3xl font-bold text-white mb-2">
              Trade ETP
            </h1>
            <p className="text-gray-400">
              Buy or sell ETP tokens instantly
            </p>
          </div>

          {/* Trade Card */}
          <Card className="trade-panel" data-testid="trade-card">
            <CardContent className="p-6">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="w-full bg-black/50 p-1 mb-6">
                  <TabsTrigger 
                    value="buy" 
                    className="flex-1 data-[state=active]:bg-cyan-400 data-[state=active]:text-black font-bold"
                    data-testid="buy-tab"
                  >
                    Buy ETP
                  </TabsTrigger>
                  <TabsTrigger 
                    value="sell" 
                    className="flex-1 data-[state=active]:bg-purple-500 data-[state=active]:text-white font-bold"
                    data-testid="sell-tab"
                  >
                    Sell ETP
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="buy" className="mt-0">
                  {/* From Input */}
                  <div className="crypto-input mb-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs text-gray-500 uppercase tracking-wider">You Pay</span>
                      <span className="text-xs text-gray-400">
                        Balance: <span className="text-yellow-400 font-mono">{formatBalance(bnbBalance)}</span> BNB
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Input
                        type="number"
                        placeholder="0.0"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="bg-transparent border-0 text-2xl font-mono text-white focus:ring-0 p-0"
                        data-testid="buy-input"
                      />
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={handleMaxClick}
                          className="text-cyan-400 text-xs hover:text-cyan-300"
                          data-testid="max-btn"
                        >
                          MAX
                        </Button>
                        <div className="flex items-center gap-2 px-3 py-1 bg-yellow-400/10 rounded-lg">
                          <div className="w-6 h-6 rounded-full bg-yellow-400 flex items-center justify-center text-black text-xs font-bold">B</div>
                          <span className="text-yellow-400 font-bold">BNB</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Swap Arrow */}
                  <div className="flex justify-center my-2">
                    <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                      <ArrowDown className="text-gray-400" size={20} />
                    </div>
                  </div>

                  {/* To Output */}
                  <div className="crypto-input mb-6">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs text-gray-500 uppercase tracking-wider">You Receive</span>
                      <span className="text-xs text-gray-400">
                        Balance: <span className="text-cyan-400 font-mono">{formatBalance(etpBalance)}</span> ETP
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Input
                        type="text"
                        value={estimatedOutput}
                        readOnly
                        className="bg-transparent border-0 text-2xl font-mono text-white focus:ring-0 p-0"
                        data-testid="buy-output"
                      />
                      <div className="flex items-center gap-2 px-3 py-1 bg-cyan-400/10 rounded-lg">
                        <div className="token-logo w-6 h-6 text-xs">ETP</div>
                        <span className="text-cyan-400 font-bold">ETP</span>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="sell" className="mt-0">
                  {/* From Input */}
                  <div className="crypto-input mb-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs text-gray-500 uppercase tracking-wider">You Pay</span>
                      <span className="text-xs text-gray-400">
                        Balance: <span className="text-cyan-400 font-mono">{formatBalance(etpBalance)}</span> ETP
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Input
                        type="number"
                        placeholder="0.0"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="bg-transparent border-0 text-2xl font-mono text-white focus:ring-0 p-0"
                        data-testid="sell-input"
                      />
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={handleMaxClick}
                          className="text-purple-400 text-xs hover:text-purple-300"
                          data-testid="sell-max-btn"
                        >
                          MAX
                        </Button>
                        <div className="flex items-center gap-2 px-3 py-1 bg-cyan-400/10 rounded-lg">
                          <div className="token-logo w-6 h-6 text-xs">ETP</div>
                          <span className="text-cyan-400 font-bold">ETP</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Swap Arrow */}
                  <div className="flex justify-center my-2">
                    <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                      <ArrowDown className="text-gray-400" size={20} />
                    </div>
                  </div>

                  {/* To Output */}
                  <div className="crypto-input mb-6">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs text-gray-500 uppercase tracking-wider">You Receive</span>
                      <span className="text-xs text-gray-400">
                        Balance: <span className="text-yellow-400 font-mono">{formatBalance(bnbBalance)}</span> BNB
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Input
                        type="text"
                        value={estimatedOutput}
                        readOnly
                        className="bg-transparent border-0 text-2xl font-mono text-white focus:ring-0 p-0"
                        data-testid="sell-output"
                      />
                      <div className="flex items-center gap-2 px-3 py-1 bg-yellow-400/10 rounded-lg">
                        <div className="w-6 h-6 rounded-full bg-yellow-400 flex items-center justify-center text-black text-xs font-bold">B</div>
                        <span className="text-yellow-400 font-bold">BNB</span>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                {/* Trade Info */}
                <div className="space-y-2 mb-6 p-4 bg-black/30 rounded-lg">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-400 flex items-center gap-1">
                      <Info size={14} />
                      Rate
                    </span>
                    <span className="text-white font-mono">
                      1 ETP = {MOCK_ETP_PRICE} BNB
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-400">Slippage Tolerance</span>
                    <span className="text-white font-mono">{slippage}%</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-400">Network</span>
                    <span className="text-yellow-400">BSC</span>
                  </div>
                </div>

                {/* Swap Button */}
                <Button
                  onClick={handleSwap}
                  disabled={isLoading || !amount || parseFloat(amount) <= 0}
                  className={`w-full py-6 font-bold uppercase tracking-wider text-lg ${
                    activeTab === 'buy' 
                      ? 'bg-cyan-400 text-black hover:shadow-[0_0_30px_rgba(0,240,255,0.6)]'
                      : 'bg-purple-500 text-white hover:shadow-[0_0_30px_rgba(112,0,255,0.6)]'
                  }`}
                  data-testid="swap-btn"
                >
                  {isLoading ? (
                    <span className="flex items-center justify-center gap-2">
                      <Loader2 className="animate-spin" size={20} />
                      Processing...
                    </span>
                  ) : txStatus === 'success' ? (
                    <span className="flex items-center justify-center gap-2">
                      <CheckCircle size={20} />
                      Success!
                    </span>
                  ) : txStatus === 'error' ? (
                    <span className="flex items-center justify-center gap-2">
                      <AlertCircle size={20} />
                      Failed
                    </span>
                  ) : (
                    `${activeTab === 'buy' ? 'Buy' : 'Sell'} ETP`
                  )}
                </Button>
              </Tabs>
            </CardContent>
          </Card>

          {/* Info Card */}
          <Card className="glass border-white/5 mt-6">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <Info className="text-cyan-400 flex-shrink-0 mt-0.5" size={18} />
                <div>
                  <p className="text-gray-400 text-sm">
                    This is a demo trading interface. In production, this would connect to a DEX 
                    like PancakeSwap for real token swaps on BSC.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </Layout>
  );
};

export default Trade;
