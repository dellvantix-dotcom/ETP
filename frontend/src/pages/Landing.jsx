import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWalletContext } from '../context/WalletContext';
import { getPlatformStatsApi } from '../lib/api';
import { motion } from 'framer-motion';
import { 
  Wallet, 
  TrendingUp, 
  Shield, 
  Zap,
  ArrowRight,
  Users,
  Coins,
  BarChart3
} from 'lucide-react';
import { Button } from '../components/ui/button';

const Landing = () => {
  const navigate = useNavigate();
  const { isConnected, isConnecting, connectWallet } = useWalletContext();
  const [stats, setStats] = useState({
    total_wallets: 0,
    total_transactions: 0,
    total_staked_etp: '0',
    apy: '12%'
  });

  useEffect(() => {
    if (isConnected) {
      navigate('/dashboard');
    }
  }, [isConnected, navigate]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await getPlatformStatsApi();
        setStats(data);
      } catch (error) {
        console.log('Stats fetch error:', error);
      }
    };
    fetchStats();
  }, []);

  const handleConnect = async () => {
    const result = await connectWallet();
    if (result) {
      navigate('/dashboard');
    }
  };

  const features = [
    {
      icon: Wallet,
      title: 'Multi-Wallet Support',
      description: 'Connect with MetaMask or Trust Wallet seamlessly on BSC network.'
    },
    {
      icon: TrendingUp,
      title: 'Trade ETP',
      description: 'Buy and sell ETP tokens instantly with low transaction fees.'
    },
    {
      icon: Coins,
      title: 'Stake & Earn',
      description: 'Stake your ETP tokens and earn up to 12% APY rewards.'
    },
    {
      icon: Shield,
      title: 'Secure & Transparent',
      description: 'Built on BSC with full transparency and security.'
    }
  ];

  return (
    <div className="min-h-screen bg-[#050505] grid-bg overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center hero-gradient">
        {/* Background Effects */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-400/10 rounded-full blur-[120px]" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-[120px]" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left Content */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-400/10 border border-cyan-400/30 mb-6">
                <Zap size={16} className="text-cyan-400" />
                <span className="text-cyan-400 text-sm font-medium">BSC Network</span>
              </div>

              <h1 className="font-heading text-5xl md:text-7xl font-black tracking-tighter uppercase mb-6">
                <span className="text-white">The Future of</span>
                <br />
                <span className="gradient-text">EtherPulse</span>
              </h1>

              <p className="text-gray-400 text-lg md:text-xl leading-relaxed mb-8 max-w-lg">
                Connect your wallet, trade ETP tokens, stake and earn rewards. 
                Experience the next generation of decentralized finance.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  onClick={handleConnect}
                  disabled={isConnecting}
                  className="skew-btn bg-cyan-400 text-black font-bold uppercase tracking-wider hover:shadow-[0_0_30px_rgba(0,240,255,0.6)] px-8 py-6 text-lg"
                  data-testid="hero-connect-btn"
                >
                  <span className="flex items-center gap-3">
                    <Wallet size={22} />
                    {isConnecting ? 'Connecting...' : 'Connect Wallet'}
                  </span>
                </Button>

                <Button
                  variant="outline"
                  className="skew-btn border-purple-500/50 text-purple-400 hover:bg-purple-500/10 font-bold uppercase tracking-wider px-8 py-6 text-lg"
                  onClick={() => document.getElementById('features').scrollIntoView({ behavior: 'smooth' })}
                  data-testid="learn-more-btn"
                >
                  <span className="flex items-center gap-3">
                    Learn More
                    <ArrowRight size={22} />
                  </span>
                </Button>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-3 gap-6 mt-12 pt-8 border-t border-white/10">
                <div>
                  <p className="text-3xl font-heading font-bold text-white">{stats.total_wallets}+</p>
                  <p className="text-gray-500 text-sm">Active Wallets</p>
                </div>
                <div>
                  <p className="text-3xl font-heading font-bold text-cyan-400">{stats.apy}</p>
                  <p className="text-gray-500 text-sm">Staking APY</p>
                </div>
                <div>
                  <p className="text-3xl font-heading font-bold text-purple-400">{parseFloat(stats.total_staked_etp).toLocaleString()}</p>
                  <p className="text-gray-500 text-sm">Total Staked</p>
                </div>
              </div>
            </motion.div>

            {/* Right Content - Token Visual */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="hidden lg:flex justify-center items-center"
            >
              <div className="relative">
                {/* Glow Effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-400/20 to-purple-500/20 blur-[80px] rounded-full" />
                
                {/* Token Circle */}
                <div className="relative w-80 h-80 rounded-full bg-gradient-to-br from-cyan-400 to-purple-500 p-1 animate-pulse-glow">
                  <div className="w-full h-full rounded-full bg-[#0a0a0a] flex flex-col items-center justify-center">
                    <span className="font-heading text-6xl font-black gradient-text">ETP</span>
                    <span className="text-gray-400 mt-2">EtherPulse Token</span>
                  </div>
                </div>

                {/* Floating Elements */}
                <motion.div
                  animate={{ y: [-10, 10, -10] }}
                  transition={{ duration: 3, repeat: Infinity }}
                  className="absolute -top-8 -right-8 p-4 glass rounded-xl"
                >
                  <TrendingUp className="text-green-400" size={32} />
                </motion.div>

                <motion.div
                  animate={{ y: [10, -10, 10] }}
                  transition={{ duration: 3, repeat: Infinity, delay: 0.5 }}
                  className="absolute -bottom-8 -left-8 p-4 glass rounded-xl"
                >
                  <Shield className="text-cyan-400" size={32} />
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-white mb-4">
              Why Choose EtherPulse?
            </h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Built on BSC for speed, security, and low fees. Experience DeFi the way it should be.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="group p-6 glass rounded-xl card-hover"
                data-testid={`feature-${index}`}
              >
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-cyan-400/20 to-purple-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <feature.icon className="text-cyan-400" size={24} />
                </div>
                <h3 className="font-heading text-xl font-semibold text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-400/5 to-transparent" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid md:grid-cols-4 gap-8">
            {[
              { icon: Users, value: `${stats.total_wallets}+`, label: 'Active Users', color: 'cyan' },
              { icon: BarChart3, value: `${stats.total_transactions}+`, label: 'Transactions', color: 'purple' },
              { icon: Coins, value: `${parseFloat(stats.total_staked_etp).toLocaleString()}`, label: 'ETP Staked', color: 'green' },
              { icon: TrendingUp, value: stats.apy, label: 'Staking APY', color: 'yellow' }
            ].map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="text-center"
                data-testid={`stat-${index}`}
              >
                <div className={`w-16 h-16 mx-auto rounded-full bg-${stat.color}-400/10 flex items-center justify-center mb-4`}>
                  <stat.icon className={`text-${stat.color}-400`} size={28} />
                </div>
                <p className="font-heading text-4xl font-bold text-white mb-2">{stat.value}</p>
                <p className="text-gray-500 text-sm uppercase tracking-wider">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="glass rounded-2xl p-12"
          >
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-white mb-4">
              Ready to Start?
            </h2>
            <p className="text-gray-400 mb-8 max-w-xl mx-auto">
              Connect your wallet and start trading, staking, and earning rewards with EtherPulse today.
            </p>
            <Button
              onClick={handleConnect}
              disabled={isConnecting}
              className="skew-btn bg-cyan-400 text-black font-bold uppercase tracking-wider hover:shadow-[0_0_30px_rgba(0,240,255,0.6)] px-10 py-6 text-lg"
              data-testid="cta-connect-btn"
            >
              <span className="flex items-center gap-3">
                <Wallet size={22} />
                {isConnecting ? 'Connecting...' : 'Connect Wallet'}
              </span>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="token-logo text-xs">ETP</div>
              <span className="font-heading font-bold gradient-text">EtherPulse</span>
            </div>
            <p className="text-gray-500 text-sm">
              © 2024 EtherPulse. Built on BNB Smart Chain.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
