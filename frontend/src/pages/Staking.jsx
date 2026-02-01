import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWalletContext } from '../context/WalletContext';
import { stakeTokensApi, unstakeTokensApi, getStakingInfoApi, createTransactionApi } from '../lib/api';
import { motion } from 'framer-motion';
import { 
  Coins,
  Lock,
  Unlock,
  TrendingUp,
  Clock,
  Info,
  Loader2,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Progress } from '../components/ui/progress';
import { toast } from 'sonner';
import Layout from '../components/Layout';

const APY = 12; // 12% APY

const Staking = () => {
  const navigate = useNavigate();
  const { 
    account, 
    isConnected, 
    etpBalance,
    refreshBalances
  } = useWalletContext();

  const [activeTab, setActiveTab] = useState('stake');
  const [amount, setAmount] = useState('');
  const [stakingInfo, setStakingInfo] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingInfo, setIsLoadingInfo] = useState(true);

  useEffect(() => {
    if (!isConnected) {
      navigate('/');
    }
  }, [isConnected, navigate]);

  useEffect(() => {
    const fetchStakingInfo = async () => {
      if (!account) return;
      
      setIsLoadingInfo(true);
      try {
        const data = await getStakingInfoApi(account);
        setStakingInfo(data);
      } catch (error) {
        console.error('Error fetching staking info:', error);
      } finally {
        setIsLoadingInfo(false);
      }
    };

    fetchStakingInfo();
    // Refresh every 30 seconds to update rewards
    const interval = setInterval(fetchStakingInfo, 30000);
    return () => clearInterval(interval);
  }, [account]);

  const handleMaxClick = () => {
    if (activeTab === 'stake') {
      setAmount(etpBalance);
    } else if (stakingInfo) {
      setAmount(stakingInfo.staked_amount || '0');
    }
  };

  const handleStake = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    if (parseFloat(amount) > parseFloat(etpBalance)) {
      toast.error('Insufficient ETP balance');
      return;
    }

    setIsLoading(true);
    try {
      await stakeTokensApi(account, amount);
      await createTransactionApi(account, 'stake', amount, 'ETP');
      
      toast.success(`Successfully staked ${amount} ETP`);
      
      // Refresh data
      const data = await getStakingInfoApi(account);
      setStakingInfo(data);
      await refreshBalances();
      
      setAmount('');
    } catch (error) {
      console.error('Stake error:', error);
      toast.error('Staking failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUnstake = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    if (!stakingInfo || parseFloat(amount) > parseFloat(stakingInfo.staked_amount || 0)) {
      toast.error('Insufficient staked amount');
      return;
    }

    setIsLoading(true);
    try {
      await unstakeTokensApi(account, amount);
      await createTransactionApi(account, 'unstake', amount, 'ETP');
      
      toast.success(`Successfully unstaked ${amount} ETP`);
      
      // Refresh data
      const data = await getStakingInfoApi(account);
      setStakingInfo(data);
      await refreshBalances();
      
      setAmount('');
    } catch (error) {
      console.error('Unstake error:', error);
      toast.error('Unstaking failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const formatBalance = (bal) => {
    const num = parseFloat(bal);
    if (isNaN(num)) return '0.0000';
    return num.toFixed(4);
  };

  const calculateDailyRewards = () => {
    if (!stakingInfo || !stakingInfo.staked_amount) return '0';
    const staked = parseFloat(stakingInfo.staked_amount);
    const daily = (staked * APY / 100) / 365;
    return daily.toFixed(6);
  };

  const stakedAmount = parseFloat(stakingInfo?.staked_amount || 0);
  const totalBalance = parseFloat(etpBalance) + stakedAmount;
  const stakedPercentage = totalBalance > 0 ? (stakedAmount / totalBalance) * 100 : 0;

  if (!isConnected) return null;

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 lg:pb-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="font-heading text-2xl md:text-3xl font-bold text-white mb-2">
            Stake ETP
          </h1>
          <p className="text-gray-400">
            Stake your ETP tokens and earn {APY}% APY rewards
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Stats Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="glass border-white/5 h-full" data-testid="staked-card">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                    <Lock className="text-purple-400" size={20} />
                  </div>
                  <span className="text-xs font-mono uppercase tracking-wider text-gray-500">Staked</span>
                </div>
                {isLoadingInfo ? (
                  <div className="skeleton h-8 w-32 mb-2" />
                ) : (
                  <p className="text-2xl font-heading font-bold text-white mb-1">
                    {formatBalance(stakingInfo?.staked_amount || 0)} ETP
                  </p>
                )}
                <p className="text-gray-500 text-sm">
                  ≈ ${(parseFloat(stakingInfo?.staked_amount || 0) * 0.45).toFixed(2)}
                </p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="glass border-white/5 h-full" data-testid="rewards-card">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                    <TrendingUp className="text-green-400" size={20} />
                  </div>
                  <span className="text-xs font-mono uppercase tracking-wider text-gray-500">Earned</span>
                </div>
                {isLoadingInfo ? (
                  <div className="skeleton h-8 w-32 mb-2" />
                ) : (
                  <p className="text-2xl font-heading font-bold text-green-400 mb-1">
                    {parseFloat(stakingInfo?.rewards_earned || 0).toFixed(6)} ETP
                  </p>
                )}
                <p className="text-gray-500 text-sm">
                  Daily: +{calculateDailyRewards()} ETP
                </p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="glass border-white/5 h-full" data-testid="apy-card">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-cyan-400/10 flex items-center justify-center">
                    <Coins className="text-cyan-400" size={20} />
                  </div>
                  <span className="text-xs font-mono uppercase tracking-wider text-gray-500">APY</span>
                </div>
                <p className="text-2xl font-heading font-bold text-cyan-400 mb-1">
                  {APY}%
                </p>
                <p className="text-gray-500 text-sm">
                  Annual Percentage Yield
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Staking Progress */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-6"
        >
          <Card className="glass border-white/5">
            <CardContent className="p-6">
              <div className="flex justify-between items-center mb-4">
                <span className="text-gray-400 text-sm">Staking Ratio</span>
                <span className="text-white font-mono">{stakedPercentage.toFixed(1)}% staked</span>
              </div>
              <Progress value={stakedPercentage} className="h-3 bg-white/10" />
              <div className="flex justify-between items-center mt-4 text-xs">
                <span className="text-gray-500">Available: {formatBalance(etpBalance)} ETP</span>
                <span className="text-gray-500">Staked: {formatBalance(stakingInfo?.staked_amount || 0)} ETP</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Stake/Unstake Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-6"
        >
          <Card className="trade-panel" data-testid="stake-form">
            <CardContent className="p-6">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="w-full bg-black/50 p-1 mb-6">
                  <TabsTrigger 
                    value="stake" 
                    className="flex-1 data-[state=active]:bg-purple-500 data-[state=active]:text-white font-bold"
                    data-testid="stake-tab"
                  >
                    <Lock size={16} className="mr-2" />
                    Stake
                  </TabsTrigger>
                  <TabsTrigger 
                    value="unstake" 
                    className="flex-1 data-[state=active]:bg-cyan-400 data-[state=active]:text-black font-bold"
                    data-testid="unstake-tab"
                  >
                    <Unlock size={16} className="mr-2" />
                    Unstake
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="stake" className="mt-0">
                  <div className="crypto-input mb-6">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs text-gray-500 uppercase tracking-wider">Amount to Stake</span>
                      <span className="text-xs text-gray-400">
                        Available: <span className="text-cyan-400 font-mono">{formatBalance(etpBalance)}</span> ETP
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Input
                        type="number"
                        placeholder="0.0"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="bg-transparent border-0 text-2xl font-mono text-white focus:ring-0 p-0"
                        data-testid="stake-input"
                      />
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={handleMaxClick}
                          className="text-purple-400 text-xs hover:text-purple-300"
                          data-testid="stake-max-btn"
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

                  {/* Estimated Rewards */}
                  <div className="space-y-2 mb-6 p-4 bg-black/30 rounded-lg">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-400">APY</span>
                      <span className="text-green-400 font-mono">{APY}%</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-400">Est. Daily Rewards</span>
                      <span className="text-white font-mono">
                        {amount ? ((parseFloat(amount) * APY / 100) / 365).toFixed(6) : '0.000000'} ETP
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-400">Est. Monthly Rewards</span>
                      <span className="text-white font-mono">
                        {amount ? ((parseFloat(amount) * APY / 100) / 12).toFixed(6) : '0.000000'} ETP
                      </span>
                    </div>
                  </div>

                  <Button
                    onClick={handleStake}
                    disabled={isLoading || !amount || parseFloat(amount) <= 0}
                    className="w-full py-6 font-bold uppercase tracking-wider text-lg bg-purple-500 text-white hover:shadow-[0_0_30px_rgba(112,0,255,0.6)]"
                    data-testid="stake-btn"
                  >
                    {isLoading ? (
                      <span className="flex items-center justify-center gap-2">
                        <Loader2 className="animate-spin" size={20} />
                        Staking...
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-2">
                        <Lock size={20} />
                        Stake ETP
                      </span>
                    )}
                  </Button>
                </TabsContent>

                <TabsContent value="unstake" className="mt-0">
                  <div className="crypto-input mb-6">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs text-gray-500 uppercase tracking-wider">Amount to Unstake</span>
                      <span className="text-xs text-gray-400">
                        Staked: <span className="text-purple-400 font-mono">{formatBalance(stakingInfo?.staked_amount || 0)}</span> ETP
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Input
                        type="number"
                        placeholder="0.0"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="bg-transparent border-0 text-2xl font-mono text-white focus:ring-0 p-0"
                        data-testid="unstake-input"
                      />
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={handleMaxClick}
                          className="text-cyan-400 text-xs hover:text-cyan-300"
                          data-testid="unstake-max-btn"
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

                  <div className="space-y-2 mb-6 p-4 bg-black/30 rounded-lg">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-400">Currently Staked</span>
                      <span className="text-white font-mono">{formatBalance(stakingInfo?.staked_amount || 0)} ETP</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-400">After Unstaking</span>
                      <span className="text-white font-mono">
                        {Math.max(0, parseFloat(stakingInfo?.staked_amount || 0) - parseFloat(amount || 0)).toFixed(4)} ETP
                      </span>
                    </div>
                  </div>

                  <Button
                    onClick={handleUnstake}
                    disabled={isLoading || !amount || parseFloat(amount) <= 0}
                    className="w-full py-6 font-bold uppercase tracking-wider text-lg bg-cyan-400 text-black hover:shadow-[0_0_30px_rgba(0,240,255,0.6)]"
                    data-testid="unstake-btn"
                  >
                    {isLoading ? (
                      <span className="flex items-center justify-center gap-2">
                        <Loader2 className="animate-spin" size={20} />
                        Unstaking...
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-2">
                        <Unlock size={20} />
                        Unstake ETP
                      </span>
                    )}
                  </Button>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </motion.div>

        {/* Info */}
        <Card className="glass border-white/5 mt-6">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <Info className="text-cyan-400 flex-shrink-0 mt-0.5" size={18} />
              <div className="text-gray-400 text-sm space-y-2">
                <p>• Staking rewards are calculated at {APY}% APY and accrue in real-time.</p>
                <p>• You can unstake your tokens at any time without penalty.</p>
                <p>• Claim your rewards from the Rewards page.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default Staking;
