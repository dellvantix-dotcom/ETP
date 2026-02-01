import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWalletContext } from '../context/WalletContext';
import { getStakingInfoApi, claimRewardsApi } from '../lib/api';
import { motion } from 'framer-motion';
import { 
  Gift,
  TrendingUp,
  Clock,
  Coins,
  Loader2,
  CheckCircle,
  Sparkles,
  Calendar
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { toast } from 'sonner';
import Layout from '../components/Layout';

const Rewards = () => {
  const navigate = useNavigate();
  const { account, isConnected, refreshBalances } = useWalletContext();

  const [stakingInfo, setStakingInfo] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isClaiming, setIsClaiming] = useState(false);
  const [claimSuccess, setClaimSuccess] = useState(false);

  useEffect(() => {
    if (!isConnected) {
      navigate('/');
    }
  }, [isConnected, navigate]);

  useEffect(() => {
    const fetchData = async () => {
      if (!account) return;
      
      setIsLoading(true);
      try {
        const data = await getStakingInfoApi(account);
        setStakingInfo(data);
      } catch (error) {
        console.error('Error fetching staking info:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
    // Refresh every 15 seconds to show real-time rewards
    const interval = setInterval(fetchData, 15000);
    return () => clearInterval(interval);
  }, [account]);

  const handleClaimRewards = async () => {
    const rewardAmount = parseFloat(stakingInfo?.rewards_earned || 0);
    
    if (rewardAmount <= 0) {
      toast.error('No rewards available to claim');
      return;
    }

    setIsClaiming(true);
    try {
      await claimRewardsApi(account, stakingInfo.rewards_earned);
      
      setClaimSuccess(true);
      toast.success(`Successfully claimed ${rewardAmount.toFixed(6)} ETP!`);
      
      // Refresh data
      await refreshBalances();
      const data = await getStakingInfoApi(account);
      setStakingInfo(data);
      
      setTimeout(() => setClaimSuccess(false), 3000);
    } catch (error) {
      console.error('Claim error:', error);
      toast.error('Failed to claim rewards. Please try again.');
    } finally {
      setIsClaiming(false);
    }
  };

  const formatNumber = (num) => {
    const parsed = parseFloat(num);
    if (isNaN(parsed)) return '0.000000';
    return parsed.toFixed(6);
  };

  const calculateTimeStaking = () => {
    if (!stakingInfo?.staked_at) return 'N/A';
    const stakedAt = new Date(stakingInfo.staked_at);
    const now = new Date();
    const diff = now - stakedAt;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h`;
    return 'Just started';
  };

  const rewardAmount = parseFloat(stakingInfo?.rewards_earned || 0);
  const stakedAmount = parseFloat(stakingInfo?.staked_amount || 0);
  const hasRewards = rewardAmount > 0;

  if (!isConnected) return null;

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 lg:pb-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="font-heading text-2xl md:text-3xl font-bold text-white mb-2">
            Staking Rewards
          </h1>
          <p className="text-gray-400">
            Claim your earned ETP rewards
          </p>
        </div>

        {/* Main Rewards Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="glass border-white/5 overflow-hidden" data-testid="rewards-main-card">
            <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-cyan-500/5" />
            <CardContent className="relative p-8 text-center">
              {/* Rewards Icon */}
              <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-green-400/20 to-cyan-400/20 flex items-center justify-center mb-6">
                <Gift className="text-green-400" size={40} />
              </div>

              {/* Rewards Amount */}
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-gray-500 mb-2">
                Available Rewards
              </p>
              
              {isLoading ? (
                <div className="skeleton h-16 w-64 mx-auto mb-4" />
              ) : (
                <motion.div
                  key={stakingInfo?.rewards_earned}
                  initial={{ scale: 0.9 }}
                  animate={{ scale: 1 }}
                  className={`mb-4 ${hasRewards ? 'reward-highlight' : ''}`}
                >
                  <h2 className="text-5xl md:text-6xl font-heading font-black text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-cyan-400">
                    {formatNumber(stakingInfo?.rewards_earned)}
                  </h2>
                  <p className="text-xl text-gray-400 mt-2">ETP</p>
                </motion.div>
              )}

              {/* Value in USD */}
              <p className="text-gray-500 mb-8">
                ≈ ${(rewardAmount * 0.45).toFixed(4)} USD
              </p>

              {/* Claim Button */}
              <Button
                onClick={handleClaimRewards}
                disabled={isClaiming || !hasRewards || isLoading}
                className={`px-12 py-6 font-bold uppercase tracking-wider text-lg ${
                  hasRewards 
                    ? 'bg-gradient-to-r from-green-400 to-cyan-400 text-black hover:shadow-[0_0_40px_rgba(0,255,148,0.5)]'
                    : 'bg-gray-700 text-gray-400 cursor-not-allowed'
                }`}
                data-testid="claim-btn"
              >
                {isClaiming ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="animate-spin" size={20} />
                    Claiming...
                  </span>
                ) : claimSuccess ? (
                  <span className="flex items-center justify-center gap-2">
                    <CheckCircle size={20} />
                    Claimed!
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <Sparkles size={20} />
                    Claim Rewards
                  </span>
                )}
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-3 gap-6 mt-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="glass border-white/5" data-testid="staked-amount-card">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                    <Coins className="text-purple-400" size={20} />
                  </div>
                </div>
                <p className="text-xs font-mono uppercase tracking-wider text-gray-500 mb-1">
                  Currently Staked
                </p>
                <p className="text-2xl font-heading font-bold text-white">
                  {stakedAmount.toFixed(4)} ETP
                </p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="glass border-white/5" data-testid="time-staking-card">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-cyan-400/10 flex items-center justify-center">
                    <Clock className="text-cyan-400" size={20} />
                  </div>
                </div>
                <p className="text-xs font-mono uppercase tracking-wider text-gray-500 mb-1">
                  Time Staking
                </p>
                <p className="text-2xl font-heading font-bold text-white">
                  {calculateTimeStaking()}
                </p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="glass border-white/5" data-testid="daily-rate-card">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                    <TrendingUp className="text-green-400" size={20} />
                  </div>
                </div>
                <p className="text-xs font-mono uppercase tracking-wider text-gray-500 mb-1">
                  Daily Rate
                </p>
                <p className="text-2xl font-heading font-bold text-green-400">
                  +{((stakedAmount * 0.12) / 365).toFixed(6)} ETP
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Rewards History Placeholder */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-6"
        >
          <Card className="glass border-white/5">
            <CardHeader>
              <CardTitle className="text-lg font-heading text-white flex items-center gap-2">
                <Calendar size={20} className="text-cyan-400" />
                Reward Projections
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-4 gap-4">
                {[
                  { period: '1 Day', multiplier: 1/365 },
                  { period: '1 Week', multiplier: 7/365 },
                  { period: '1 Month', multiplier: 30/365 },
                  { period: '1 Year', multiplier: 1 }
                ].map((item) => {
                  const projected = stakedAmount * 0.12 * item.multiplier;
                  return (
                    <div key={item.period} className="p-4 bg-black/30 rounded-lg text-center">
                      <p className="text-gray-500 text-xs mb-2">{item.period}</p>
                      <p className="text-white font-mono text-lg">
                        +{projected.toFixed(4)}
                      </p>
                      <p className="text-gray-600 text-xs">ETP</p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Info */}
        <Card className="glass border-white/5 mt-6">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <Gift className="text-green-400 flex-shrink-0 mt-0.5" size={18} />
              <div className="text-gray-400 text-sm space-y-2">
                <p>• Rewards accrue in real-time based on your staked amount.</p>
                <p>• Claim your rewards at any time - they will be added to your wallet balance.</p>
                <p>• The more you stake, the more you earn!</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default Rewards;
