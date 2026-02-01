import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWalletContext } from '../context/WalletContext';
import { getTransactionsApi } from '../lib/api';
import { motion } from 'framer-motion';
import { 
  History as HistoryIcon,
  TrendingUp,
  TrendingDown,
  Coins,
  Gift,
  ExternalLink,
  Search,
  Filter,
  RefreshCw
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { Badge } from '../components/ui/badge';
import Layout from '../components/Layout';

const txTypeConfig = {
  buy: { icon: TrendingUp, color: 'text-green-400', bg: 'bg-green-400/10', label: 'Buy' },
  sell: { icon: TrendingDown, color: 'text-red-400', bg: 'bg-red-400/10', label: 'Sell' },
  stake: { icon: Coins, color: 'text-purple-400', bg: 'bg-purple-400/10', label: 'Stake' },
  unstake: { icon: Coins, color: 'text-cyan-400', bg: 'bg-cyan-400/10', label: 'Unstake' },
  claim_reward: { icon: Gift, color: 'text-yellow-400', bg: 'bg-yellow-400/10', label: 'Reward' }
};

const History = () => {
  const navigate = useNavigate();
  const { account, isConnected } = useWalletContext();

  const [transactions, setTransactions] = useState([]);
  const [filteredTx, setFilteredTx] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    if (!isConnected) {
      navigate('/');
    }
  }, [isConnected, navigate]);

  useEffect(() => {
    const fetchTransactions = async () => {
      if (!account) return;
      
      setIsLoading(true);
      try {
        const data = await getTransactionsApi(account, 100);
        setTransactions(data);
        setFilteredTx(data);
      } catch (error) {
        console.error('Error fetching transactions:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTransactions();
  }, [account]);

  useEffect(() => {
    let filtered = [...transactions];
    
    // Filter by type
    if (typeFilter !== 'all') {
      filtered = filtered.filter(tx => tx.transaction_type === typeFilter);
    }
    
    // Filter by search (tx hash or amount)
    if (searchTerm) {
      filtered = filtered.filter(tx => 
        tx.tx_hash?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tx.amount?.includes(searchTerm) ||
        tx.id?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    setFilteredTx(filtered);
  }, [transactions, typeFilter, searchTerm]);

  const handleRefresh = async () => {
    if (!account) return;
    
    setIsRefreshing(true);
    try {
      const data = await getTransactionsApi(account, 100);
      setTransactions(data);
    } catch (error) {
      console.error('Error refreshing:', error);
    } finally {
      setIsRefreshing(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatAmount = (amount) => {
    const num = parseFloat(amount);
    if (isNaN(num)) return '0.0000';
    return num.toFixed(4);
  };

  if (!isConnected) return null;

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 lg:pb-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="font-heading text-2xl md:text-3xl font-bold text-white mb-2">
              Transaction History
            </h1>
            <p className="text-gray-400">
              View all your ETP transactions
            </p>
          </div>
          <Button
            onClick={handleRefresh}
            variant="outline"
            className="border-white/10 hover:border-cyan-400/50"
            disabled={isRefreshing}
            data-testid="refresh-history-btn"
          >
            <RefreshCw size={16} className={`mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        {/* Filters */}
        <Card className="glass border-white/5 mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                <Input
                  placeholder="Search by ID or amount..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-black/50 border-white/10"
                  data-testid="search-input"
                />
              </div>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-full sm:w-48 bg-black/50 border-white/10" data-testid="type-filter">
                  <Filter size={16} className="mr-2 text-gray-500" />
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent className="bg-[#0a0a0a] border-white/10">
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="buy">Buy</SelectItem>
                  <SelectItem value="sell">Sell</SelectItem>
                  <SelectItem value="stake">Stake</SelectItem>
                  <SelectItem value="unstake">Unstake</SelectItem>
                  <SelectItem value="claim_reward">Rewards</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Transactions List */}
        <Card className="glass border-white/5" data-testid="transactions-list">
          <CardHeader>
            <CardTitle className="text-lg font-heading text-white flex items-center gap-2">
              <HistoryIcon size={20} className="text-cyan-400" />
              Transactions ({filteredTx.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-8">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="flex items-center gap-4 py-4 border-b border-white/5">
                    <div className="skeleton w-10 h-10 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <div className="skeleton h-4 w-32" />
                      <div className="skeleton h-3 w-48" />
                    </div>
                    <div className="skeleton h-6 w-24" />
                  </div>
                ))}
              </div>
            ) : filteredTx.length === 0 ? (
              <div className="p-12 text-center">
                <HistoryIcon className="mx-auto text-gray-600 mb-4" size={48} />
                <p className="text-gray-400">No transactions found</p>
                {(typeFilter !== 'all' || searchTerm) && (
                  <Button
                    variant="ghost"
                    onClick={() => { setTypeFilter('all'); setSearchTerm(''); }}
                    className="mt-4 text-cyan-400 hover:text-cyan-300"
                  >
                    Clear Filters
                  </Button>
                )}
              </div>
            ) : (
              <div className="divide-y divide-white/5">
                {filteredTx.map((tx, index) => {
                  const config = txTypeConfig[tx.transaction_type] || txTypeConfig.buy;
                  const Icon = config.icon;
                  const isPositive = tx.transaction_type === 'buy' || tx.transaction_type === 'claim_reward';
                  
                  return (
                    <motion.div
                      key={tx.id || index}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="tx-row"
                      data-testid={`tx-row-${index}`}
                    >
                      {/* Type Icon */}
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${config.bg}`}>
                          <Icon size={18} className={config.color} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-white font-medium capitalize">
                              {tx.transaction_type?.replace('_', ' ')}
                            </p>
                            <Badge 
                              variant="outline" 
                              className={`text-xs ${
                                tx.status === 'confirmed' ? 'border-green-400/50 text-green-400' :
                                tx.status === 'pending' ? 'border-yellow-400/50 text-yellow-400' :
                                'border-red-400/50 text-red-400'
                              }`}
                            >
                              {tx.status || 'confirmed'}
                            </Badge>
                          </div>
                          <p className="text-gray-500 text-xs mt-1">
                            {formatDate(tx.created_at)}
                          </p>
                        </div>
                      </div>

                      {/* Amount */}
                      <div className="text-right">
                        <p className={`font-mono text-lg ${isPositive ? 'text-green-400' : 'text-white'}`}>
                          {isPositive ? '+' : '-'}{formatAmount(tx.amount)}
                        </p>
                        <p className="text-gray-500 text-xs">{tx.token_symbol}</p>
                      </div>

                      {/* External Link */}
                      {tx.tx_hash && (
                        <a
                          href={`https://bscscan.com/tx/${tx.tx_hash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ml-4 text-gray-500 hover:text-cyan-400 transition-colors"
                        >
                          <ExternalLink size={16} />
                        </a>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Stats Summary */}
        {transactions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-6"
          >
            <Card className="glass border-white/5">
              <CardContent className="p-6">
                <h3 className="text-sm font-mono uppercase tracking-wider text-gray-500 mb-4">
                  Summary
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  {Object.entries(txTypeConfig).map(([type, config]) => {
                    const count = transactions.filter(tx => tx.transaction_type === type).length;
                    const Icon = config.icon;
                    return (
                      <div key={type} className="text-center p-3 bg-black/30 rounded-lg">
                        <Icon size={18} className={`mx-auto ${config.color} mb-2`} />
                        <p className="text-white font-bold">{count}</p>
                        <p className="text-gray-500 text-xs">{config.label}</p>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </Layout>
  );
};

export default History;
