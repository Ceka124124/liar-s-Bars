import React, { useState, useEffect } from 'react';

interface RussianRouletteProps {
  onResolve: (survived: boolean) => void;
}

export const RussianRoulette: React.FC<RussianRouletteProps> = ({ onResolve }) => {
  const [stage, setStage] = useState<'intro' | 'spinning' | 'decision' | 'result'>('intro');
  const [survived, setSurvived] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setStage('spinning'), 1000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (stage === 'spinning') {
      const timer = setTimeout(() => setStage('decision'), 2000);
      return () => clearTimeout(timer);
    }
  }, [stage]);

  const handlePullTrigger = () => {
    // Fix: Corrected the random chance calculation.
    const outcome = Math.random() > 0.5; // 50% chance to survive
    setSurvived(outcome);
    setStage('result');
    setTimeout(() => onResolve(outcome), 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm">
      <div className="bg-wood-dark border-4 border-red-700 rounded-lg shadow-2xl p-8 w-full max-w-md text-white text-center">
        <h2 className="text-4xl font-bold text-red-500 mb-4 font-serif">Russian Roulette</h2>
        
        {stage === 'intro' && <p className="text-lg">You've been caught. Time to face the consequences.</p>}
        
        {stage === 'spinning' && (
            <div>
                <p className="text-lg mb-4">The cylinder spins...</p>
                <div className="text-6xl animate-spin-slow">⚙️</div>
            </div>
        )}

        {stage === 'decision' && (
          <div>
            <p className="text-lg mb-6">One chamber holds your fate. Pull the trigger.</p>
            <button
              onClick={handlePullTrigger}
              className="bg-red-700 hover:bg-red-800 text-white font-bold py-3 px-8 rounded-lg transition-colors text-xl"
            >
              Pull Trigger
            </button>
          </div>
        )}

        {stage === 'result' && (
            <div>
                <p className={`text-3xl font-bold ${survived ? 'text-green-400' : 'text-red-600'}`}>
                    {survived ? '*CLICK*' : '*BANG!*'}
                </p>
                <p className="text-xl mt-2">{survived ? "You're safe... for now." : "Your luck ran out."}</p>
            </div>
        )}

      </div>
    </div>
  );
};
