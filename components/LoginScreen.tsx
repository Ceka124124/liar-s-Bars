import React, { useState } from 'react';
import { Spinner } from './Spinner';

interface LoginScreenProps {
  onLogin: (starmakerUser: { stage_name: string, profile_image: string }) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [starmakerId, setStarmakerId] = useState('');

  const handleStarmakerLogin = async () => {
    if (!starmakerId.trim()) {
      setError("Please enter a Starmaker ID.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`https://pay.starmakerstudios.com/rapid/user?category=6&id=${starmakerId}`);
      if (!response.ok) {
        throw new Error("Network response was not ok.");
      }
      const data = await response.json();

      if (data.code === 0 && data.user) {
        onLogin(data.user);
      } else {
        throw new Error(data.message || "Invalid Starmaker ID or user not found.");
      }
    } catch (err: any) {
      console.error("Starmaker login failed:", err);
      setError(err.message || "Failed to sign in. Please check the ID and try again.");
    } finally {
      setLoading(false);
    }
  };
  
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleStarmakerLogin();
  }

  return (
    <div className="min-h-screen bg-wood-dark flex flex-col items-center justify-center text-white">
      <div className="text-center p-8 bg-wood-light rounded-xl shadow-2xl border-4 border-gold-text/50 w-full max-w-md">
        <h1 className="text-6xl font-serif text-gold-text mb-4">Bluff</h1>
        <p className="text-xl mb-8">The classic card game of deception.</p>
        
        {loading ? <Spinner /> : (
          <form onSubmit={handleFormSubmit} className="flex flex-col gap-4">
            <input
              type="text"
              value={starmakerId}
              onChange={(e) => setStarmakerId(e.target.value)}
              placeholder="Enter Starmaker ID"
              className="bg-wood-dark/70 p-3 rounded-md border border-gold-text/50 focus:outline-none focus:ring-2 focus:ring-gold-text text-center text-lg"
            />
            <button
              type="submit"
              className="bg-gold-text hover:bg-gold-text/80 text-wood-dark font-bold py-3 px-12 rounded-lg transition-colors text-2xl"
            >
              Login with Starmaker
            </button>
          </form>
        )}

        {error && <p className="text-red-400 mt-4">{error}</p>}
      </div>
    </div>
  );
};