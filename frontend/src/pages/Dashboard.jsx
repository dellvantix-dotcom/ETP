import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useWalletContext } from '../context/WalletContext';
import { getTransactionsApi, getStakingInfoApi, getPlatformStatsApi } from '../lib/api';
import { motion } from 'framer-motion';
import { 
  Wallet, 
  TrendingUp, 
  TrendingDown,
  ArrowRightLeft,
  Coins,
  Gift,
  ExternalLink,
  RefreshCw,
  Copy,
  Check
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import Layout from '../components/Layout';

// Mock price data for chart
const generatePriceData = () => {
  const data = [];
  let price = 0.45;
  for (let i = 30; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    price = price + (Math.random() - 0.48) * 0.05;
    price = Math.max(0.3, Math.min(0.6, price));
    data.push({
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      price: parseFloat(price.toFixed(4)),
    });
  }
  return data;
};

const Dashboard = () => {
  const navigate = useNavigate();
  const { 
    account, 
    isConnected, 
    etpBalance, 
    bnbBalance, 
    refreshBalances 
  } = useWalletContext();
  
  const [transactions, setTransactions] = useState([]);
  const [stakingInfo, setStakingInfo] = useState(null);
  const [stats, setStats] = useState(null);
  const [priceData, setPriceData] = useState([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isConnected) {
      navigate('/');
    }
  }, [isConnected, navigate]);

  useEffect(() => {
    setPriceData(generatePriceData());
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      if (!account) return;
      
      try {
        const [txData, stakingData, statsData] = await Promise.all([
          getTransactionsApi(account, 5),
          getStakingInfoApi(account),
          getPlatformStatsApi()
        ]);
        
        setTransactions(txData);
        setStakingInfo(stakingData);
        setStats(statsData);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      }
    };

    fetchData();
  }, [account]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshBalances();
    setPriceData(generatePriceData());
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  const copyAddress = () => {
    navigator.clipboard.writeText(account);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatBalance = (bal) => {
    const num = parseFloat(bal);
    if (isNaN(num)) return '0.0000';
    return num.toFixed(4);
  };

  const formatUSD = (bal, price = 0.45) => {
    const num = parseFloat(bal) * price;
    if (isNaN(num)) return '$0.00';
    return `$${num.toFixed(2)}`;
  };

  const currentPrice = priceData.length > 0 ? priceData[priceData.length - 1].price : 0.45;
  const previousPrice = priceData.length > 1 ? priceData[priceData.length - 2].price : 0.45;
  const priceChange = ((currentPrice - previousPrice) / previousPrice * 100).toFixed(2);
  const isPriceUp = parseFloat(priceChange) >= 0;

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="glass p-3 rounded-lg border border-white/10">
          <p className="text-gray-400 text-xs">{label}</p>
          <p className="text-cyan-400 font-mono font-bold">${payload[0].value}</p>
        </div>
      );
    }
    return null;
  };

  if (!isConnected) {
    return null;
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 lg:pb-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="font-heading text-2xl md:text-3xl font-bold text-white mb-2">
              Dashboard
            </h1>
            <div className="flex items-center gap-2">
              <span className="text-gray-500 text-sm font-mono">{account?.slice(0, 10)}...{account?.slice(-8)}</span>
              <button 
                onClick={copyAddress}
                className="text-gray-500 hover:text-cyan-400 transition-colors"
                data-testid="copy-address-btn"
              >
                {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
              </button>
              <a 
                href={`https://bscscan.com/address/${account}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-500 hover:text-cyan-400 transition-colors"
              >
                <ExternalLink size={14} />
              </a>
            </div>
          </div>
          <Button
            onClick={handleRefresh}
            variant="outline"
            className="border-white/10 hover:border-cyan-400/50"
            disabled={isRefreshing}
            data-testid="refresh-btn"
          >
            <RefreshCw size={16} className={`mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Portfolio Value - Large Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="md:col-span-8"
          >
            <Card className="glass border-white/5 overflow-hidden">
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs font-mono uppercase tracking-[0.2em] text-gray-500 mb-1">Portfolio Value</p>
                    <div className="flex items-baseline gap-3">
                      <h2 className="text-4xl font-heading font-bold text-white">
                        {formatUSD(etpBalance, currentPrice)}
                      </h2>
                      <span className={`flex items-center gap-1 text-sm ${isPriceUp ? 'text-green-400' : 'text-red-400'}`}>
                        {isPriceUp ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                        {priceChange}%
                      </span>
                    </div>
                  </div>
                  <div className="token-logo">ETP</div>
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={priceData}>
                      <defs>
                        <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#00F0FF" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#00F0FF" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis 
                        dataKey="date" 
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#64748b', fontSize: 10 }}
                        interval="preserveStartEnd"
                      />
                      <YAxis 
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#64748b', fontSize: 10 }}
                        domain={['dataMin - 0.05', 'dataMax + 0.05']}
                        tickFormatter={(val) => `$${val}`}
                      />
                      <Tooltip content={<CustomTooltip />} />
                      <Area 
                        type="monotone" 
                        dataKey="price" 
                        stroke="#00F0FF" 
                        strokeWidth={2}
                        fill="url(#priceGradient)" 
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Token Balances */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="md:col-span-4 space-y-6"
          >
            {/* ETP Balance */}
            <Card className="glass border-white/5 card-hover" data-testid="etp-balance-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-lg bg-cyan-400/10 flex items-center justify-center">
                    <Coins className="text-cyan-400" size={20} />
                  </div>
                  <span className="text-xs font-mono uppercase tracking-wider text-gray-500">ETP</span>
                </div>
                <p className="text-2xl font-heading font-bold text-white mb-1">
                  {formatBalance(etpBalance)}
                </p>
                <p className="text-gray-500 text-sm">
                  ≈ {formatUSD(etpBalance, currentPrice)}
                </p>
              </CardContent>
            </Card>

            {/* BNB Balance */}
            <Card className="glass border-white/5 card-hover" data-testid="bnb-balance-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-lg bg-yellow-400/10 flex items-center justify-center">
                    <Wallet className="text-yellow-400" size={20} />
                  </div>
                  <span className="text-xs font-mono uppercase tracking-wider text-gray-500">BNB</span>
                </div>
                <p className="text-2xl font-heading font-bold text-white mb-1">
                  {formatBalance(bnbBalance)}
                </p>
                <p className="text-gray-500 text-sm">
                  ≈ {formatUSD(bnbBalance, 600)}
                </p>
              </CardContent>
            </Card>
          </motion.div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="md:col-span-4"
          >
            <Card className="glass border-white/5 h-full">
              <CardHeader>
                <CardTitle className="text-lg font-heading text-white">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Link to="/trade" data-testid="quick-trade-btn">
                  <Button className="w-full justify-start gap-3 bg-cyan-400/10 text-cyan-400 hover:bg-cyan-400/20 border-0">
                    <ArrowRightLeft size={18} />
                    Trade ETP
                  </Button>
                </Link>
                <Link to="/staking" data-testid="quick-stake-btn">
                  <Button className="w-full justify-start gap-3 bg-purple-500/10 text-purple-400 hover:bg-purple-500/20 border-0">
                    <Coins size={18} />
                    Stake Tokens
                  </Button>
                </Link>
                <Link to="/rewards" data-testid="quick-rewards-btn">
                  <Button className="w-full justify-start gap-3 bg-green-500/10 text-green-400 hover:bg-green-500/20 border-0">
                    <Gift size={18} />
                    Claim Rewards
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </motion.div>

          {/* Staking Summary */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="md:col-span-4"
          >
            <Card className="glass border-white/5 h-full" data-testid="staking-summary-card">
              <CardHeader>
                <CardTitle className="text-lg font-heading text-white">Staking Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 text-sm">Staked Amount</span>
                    <span className="font-mono text-white">
                      {stakingInfo ? parseFloat(stakingInfo.staked_amount || 0).toFixed(4) : '0.0000'} ETP
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 text-sm">Rewards Earned</span>
                    <span className="font-mono text-green-400">
                      {stakingInfo ? parseFloat(stakingInfo.rewards_earned || 0).toFixed(6) : '0.000000'} ETP
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 text-sm">APY</span>
                    <span className="font-mono text-cyan-400">{stats?.apy || '12%'}</span>
                  </div>
                  <div className="staking-progress mt-4">
                    <div 
                      className="staking-progress-bar" 
                      style={{ width: stakingInfo?.is_active ? '60%' : '0%' }}
                    />
                  </div>
                  <p className="text-xs text-gray-500 text-center">
                    {stakingInfo?.is_active ? 'Staking Active' : 'No Active Stake'}
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Recent Transactions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="md:col-span-4"
          >
            <Card className="glass border-white/5 h-full" data-testid="recent-tx-card">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg font-heading text-white">Recent Activity</CardTitle>
                <Link to="/history" className="text-cyan-400 text-sm hover:underline">
                  View All
                </Link>
              </CardHeader>
              <CardContent>
                {transactions.length === 0 ? (
                  <p className="text-gray-500 text-sm text-center py-8">No transactions yet</p>
                ) : (
                  <div className="space-y-3">
                    {transactions.slice(0, 4).map((tx, index) => (
                      <div key={tx.id || index} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            tx.transaction_type === 'buy' ? 'bg-green-400/10' :
                            tx.transaction_type === 'sell' ? 'bg-red-400/10' :
                            tx.transaction_type === 'stake' ? 'bg-purple-400/10' :
                            'bg-cyan-400/10'
                          }`}>
                            {tx.transaction_type === 'buy' && <TrendingUp size={14} className="text-green-400" />}
                            {tx.transaction_type === 'sell' && <TrendingDown size={14} className="text-red-400" />}
                            {tx.transaction_type === 'stake' && <Coins size={14} className="text-purple-400" />}
                            {tx.transaction_type === 'claim_reward' && <Gift size={14} className="text-cyan-400" />}
                          </div>
                          <div>
                            <p className="text-white text-sm capitalize">{tx.transaction_type?.replace('_', ' ')}</p>
                            <p className="text-gray-500 text-xs">{tx.token_symbol}</p>
                          </div>
                        </div>
                        <span className={`font-mono text-sm ${
                          tx.transaction_type === 'buy' || tx.transaction_type === 'claim_reward' ? 'text-green-400' : 'text-white'
                        }`}>
                          {tx.transaction_type === 'buy' || tx.transaction_type === 'claim_reward' ? '+' : '-'}{parseFloat(tx.amount).toFixed(4)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
