import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import MatchCard from '../components/MatchCard';
import { UserPlus } from 'lucide-react';
import api from '../api/axios';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        const res = await api.get('/matches');
        setMatches(res.data.slice(0, 3));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchMatches();
  }, []);

  const handleSendRequest = async (receiverId) => {
    try {
      await api.post('/requests', { receiverId });
    } catch (err) {
      alert(err.response?.data?.message || 'Error sending request');
    }
  };

  return (
    <div className="space-y-8 animate-fade-in-up">
      <div className="glass-card p-8 bg-brand border-none">
        <h1 className="text-3xl font-bold mb-2">Welcome back, {user?.name}!</h1>
        <p className="text-white/80 max-w-2xl">
          Here is an overview of your SkillSwap account. Explore your matches and start collaborating to learn new skills.
        </p>
      </div>

      <div>
        <div className="flex justify-between items-end mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Suggested Matches</h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm">People who have what you want, and want what you have.</p>
          </div>
          <Link to="/search" className="text-brand text-sm font-medium hover:underline">View all</Link>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-brand border-r-transparent"></div>
          </div>
        ) : matches.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {matches.map(match => (
              <MatchCard 
                key={match._id} 
                user={match} 
                onAction={handleSendRequest}
                actionIcon={<UserPlus size={16} />}
              />
            ))}
          </div>
        ) : (
          <div className="glass-card p-12 text-center">
            <p className="text-gray-500 dark:text-gray-400 mb-4">No perfect matches found right now.</p>
            <Link to="/search" className="btn-primary inline-flex items-center">
               Explore Users Manually
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
