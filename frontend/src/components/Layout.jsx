import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useWalletContext } from '../context/WalletContext';
import { 
  Wallet, 
  LayoutDashboard, 
  ArrowRightLeft, 
  Coins, 
  Gift, 
  History,
  Menu,
  X,
  ChevronDown,
  ExternalLink
} from 'lucide-react';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';

const navLinks = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/trade', label: 'Trade', icon: ArrowRightLeft },
  { path: '/staking', label: 'Staking', icon: Coins },
  { path: '/rewards', label: 'Rewards', icon: Gift },
  { path: '/history', label: 'History', icon: History },
];

export const Layout = ({ children }) => {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { 
    account, 
    isConnected, 
    isConnecting, 
    connectWallet, 
    disconnectWallet,
    walletProvider,
    bnbBalance,
    etpBalance
  } = useWalletContext();

  const formatAddress = (addr) => {
    if (!addr) return '';
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  const formatBalance = (bal) => {
    const num = parseFloat(bal);
    if (num >= 1000000) return `${(num / 1000000).toFixed(2)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(2)}K`;
    return num.toFixed(4);
  };

  return (
    <div className="min-h-screen bg-[#050505] grid-bg">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-3" data-testid="nav-logo">
              <div className="token-logo text-sm">ETP</div>
              <span className="font-heading font-bold text-xl gradient-text hidden sm:block">
                EtherPulse
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`nav-link flex items-center gap-2 ${
                    location.pathname === link.path ? 'active' : ''
                  }`}
                  data-testid={`nav-${link.label.toLowerCase()}`}
                >
                  <link.icon size={18} />
                  <span>{link.label}</span>
                </Link>
              ))}
            </div>

            {/* Wallet Connection */}
            <div className="flex items-center gap-3">
              {isConnected ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      className="wallet-badge cursor-pointer hover:border-cyan-400/50"
                      data-testid="wallet-dropdown-trigger"
                    >
                      <Wallet size={16} className="text-cyan-400" />
                      <span className="text-white">{formatAddress(account)}</span>
                      <ChevronDown size={14} className="text-gray-400" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-64 bg-[#0a0a0a] border-white/10" align="end">
                    <div className="p-3 border-b border-white/10">
                      <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Connected with {walletProvider}</p>
                      <p className="font-mono text-sm text-white">{formatAddress(account)}</p>
                    </div>
                    <div className="p-3 space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400 text-sm">ETP Balance</span>
                        <span className="font-mono text-cyan-400">{formatBalance(etpBalance)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400 text-sm">BNB Balance</span>
                        <span className="font-mono text-yellow-400">{formatBalance(bnbBalance)}</span>
                      </div>
                    </div>
                    <DropdownMenuSeparator className="bg-white/10" />
                    <DropdownMenuItem
                      className="cursor-pointer text-gray-400 hover:text-white focus:text-white"
                      onClick={() => window.open(`https://bscscan.com/address/${account}`, '_blank')}
                    >
                      <ExternalLink size={14} className="mr-2" />
                      View on BSCScan
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="cursor-pointer text-red-400 hover:text-red-300 focus:text-red-300"
                      onClick={disconnectWallet}
                      data-testid="disconnect-wallet-btn"
                    >
                      Disconnect
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button
                  onClick={connectWallet}
                  disabled={isConnecting}
                  className="skew-btn bg-cyan-400 text-black font-bold uppercase tracking-wider hover:shadow-[0_0_30px_rgba(0,240,255,0.6)] px-6"
                  data-testid="connect-wallet-btn"
                >
                  <span className="flex items-center gap-2">
                    <Wallet size={18} />
                    {isConnecting ? 'Connecting...' : 'Connect'}
                  </span>
                </Button>
              )}

              {/* Mobile Menu Button */}
              <button
                className="lg:hidden p-2 text-gray-400 hover:text-white"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                data-testid="mobile-menu-toggle"
              >
                {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden glass border-t border-white/5">
            <div className="px-4 py-4 space-y-2">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    location.pathname === link.path
                      ? 'bg-cyan-400/10 text-cyan-400'
                      : 'text-gray-400 hover:bg-white/5 hover:text-white'
                  }`}
                  data-testid={`mobile-nav-${link.label.toLowerCase()}`}
                >
                  <link.icon size={20} />
                  <span className="font-medium">{link.label}</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="pt-16 min-h-screen">
        {children}
      </main>

      {/* Mobile Bottom Nav */}
      <div className="mobile-nav lg:hidden">
        <div className="flex justify-around items-center">
          {navLinks.slice(0, 5).map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`flex flex-col items-center gap-1 p-2 ${
                location.pathname === link.path ? 'text-cyan-400' : 'text-gray-500'
              }`}
              data-testid={`bottom-nav-${link.label.toLowerCase()}`}
            >
              <link.icon size={20} />
              <span className="text-xs">{link.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Layout;
