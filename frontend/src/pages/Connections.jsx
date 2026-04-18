import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import RequestCard from '../components/RequestCard';

const Connections = () => {
  const [incoming, setIncoming] = useState([]);
  const [sent, setSent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('incoming');

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const [incRes, sentRes] = await Promise.all([
          api.get('/requests/incoming'),
          api.get('/requests/sent')
        ]);
        setIncoming(incRes.data);
        setSent(sentRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchRequests();
  }, []);

  const handleStatusUpdate = async (id, status) => {
    try {
      await api.put(`/requests/${id}/status`, { status });
      setIncoming(prev => prev.map(req => req._id === id ? { ...req, status } : req));
    } catch (err) {
      console.error(err);
      alert('Error updating status');
    }
  };

  if (loading) {
    return <div className="text-center py-12"><div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-brand border-r-transparent"></div></div>;
  }

  return (
    <div className="max-w-4xl mx-auto animate-fade-in-up">
      <h1 className="text-3xl font-bold mb-8 text-gray-900 dark:text-white">Your Connections</h1>
      
      <div className="flex border-b border-gray-200 dark:border-gray-700 mb-8">
        <button 
          className={`py-3 px-6 font-medium text-sm border-b-2 transition-colors ${activeTab === 'incoming' ? 'border-brand text-brand' : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
          onClick={() => setActiveTab('incoming')}
        >
          Incoming Requests ({incoming.length})
        </button>
        <button 
          className={`py-3 px-6 font-medium text-sm border-b-2 transition-colors ${activeTab === 'sent' ? 'border-brand text-brand' : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
          onClick={() => setActiveTab('sent')}
        >
          Sent Requests ({sent.length})
        </button>
      </div>

      <div className="space-y-4">
        {activeTab === 'incoming' && (
          incoming.length > 0 ? (
            incoming.map(req => (
              <RequestCard 
                key={req._id} 
                request={req} 
                type="incoming" 
                onAccept={(id) => handleStatusUpdate(id, 'accepted')}
                onReject={(id) => handleStatusUpdate(id, 'rejected')}
              />
            ))
          ) : (
            <div className="glass-card p-8 text-center text-gray-500 dark:text-gray-400">No incoming requests yet.</div>
          )
        )}

        {activeTab === 'sent' && (
          sent.length > 0 ? (
            sent.map(req => (
              <RequestCard key={req._id} request={req} type="sent" />
            ))
          ) : (
            <div className="glass-card p-8 text-center text-gray-500 dark:text-gray-400">No sent requests yet.</div>
          )
        )}
      </div>
    </div>
  );
};

export default Connections;
