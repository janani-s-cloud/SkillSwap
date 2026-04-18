import React, { createContext, useContext, useState, useEffect } from 'react';
import { AuthContext } from './AuthContext';
import api from '../api/axios';

export const ConnectionContext = createContext();

export const ConnectionProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [connections, setConnections] = useState([]);
  const [pendingSent, setPendingSent] = useState(new Set());
  const [pendingIncoming, setPendingIncoming] = useState(new Set());
  const [accepted, setAccepted] = useState(new Set());
  const [loading, setLoading] = useState(true);

  const fetchConnections = async () => {
    if (!user) {
      setConnections([]);
      setPendingSent(new Set());
      setPendingIncoming(new Set());
      setAccepted(new Set());
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const [incRes, sentRes] = await Promise.all([
        api.get('/requests/incoming'),
        api.get('/requests/sent')
      ]);

      const pSent = new Set();
      const pIncoming = new Set();
      const acc = new Set();
      const acceptedUsers = [];

      incRes.data.forEach(req => {
        if (req.status === 'pending') pIncoming.add(req.sender._id || req.sender);
        if (req.status === 'accepted') {
          acc.add(req.sender._id || req.sender);
          acceptedUsers.push(req.sender);
        }
      });

      sentRes.data.forEach(req => {
        if (req.status === 'pending') pSent.add(req.receiver._id || req.receiver);
        if (req.status === 'accepted') {
          acc.add(req.receiver._id || req.receiver);
          acceptedUsers.push(req.receiver);
        }
      });

      setPendingSent(pSent);
      setPendingIncoming(pIncoming);
      setAccepted(acc);
      // Remove duplicates if any
      const uniqueUsersMap = new Map();
      acceptedUsers.forEach(u => uniqueUsersMap.set(u._id, u));
      setConnections(Array.from(uniqueUsersMap.values()));
      
    } catch (err) {
      console.error("Failed to fetch connection states:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConnections();
  }, [user]);

  const refreshConnections = () => {
    fetchConnections();
  };

  return (
    <ConnectionContext.Provider value={{ connections, pendingSent, pendingIncoming, accepted, refreshConnections, loading }}>
      {children}
    </ConnectionContext.Provider>
  );
};
