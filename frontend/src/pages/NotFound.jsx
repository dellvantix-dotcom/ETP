import React from 'react';
import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/button';

const NotFound = () => {
  return (
    <div className="min-h-screen bg-[#050505] grid-bg flex items-center justify-center px-4">
      <div className="text-center">
        {/* 404 Visual */}
        <div className="relative mb-8">
          <h1 className="font-heading text-[150px] md:text-[200px] font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400/20 to-purple-500/20 leading-none">
            404
          </h1>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="token-logo w-24 h-24 text-3xl animate-pulse">ETP</div>
          </div>
        </div>

        <h2 className="font-heading text-2xl md:text-3xl font-bold text-white mb-4">
          Page Not Found
        </h2>
        <p className="text-gray-400 mb-8 max-w-md mx-auto">
          The page you're looking for doesn't exist or has been moved. 
          Let's get you back on track.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/">
            <Button className="skew-btn bg-cyan-400 text-black font-bold uppercase tracking-wider hover:shadow-[0_0_30px_rgba(0,240,255,0.6)] px-8">
              <span className="flex items-center gap-2">
                <Home size={18} />
                Go Home
              </span>
            </Button>
          </Link>
          <Button 
            variant="outline" 
            onClick={() => window.history.back()}
            className="skew-btn border-white/20 text-white hover:bg-white/5 font-bold uppercase tracking-wider px-8"
          >
            <span className="flex items-center gap-2">
              <ArrowLeft size={18} />
              Go Back
            </span>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
