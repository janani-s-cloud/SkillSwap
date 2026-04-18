import React, { useState, useEffect, useContext, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import io from 'socket.io-client';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import { ConnectionContext } from '../context/ConnectionContext';
import { Send, ArrowLeft, User, MessageCircle } from 'lucide-react';
import { format } from 'date-fns';

let socket;

const Chat = () => {
  const { user } = useContext(AuthContext);
  const { connections, loading: connectionsLoading } = useContext(ConnectionContext);
  const navigate = useNavigate();
  
  const [activePartner, setActivePartner] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loadingMessages, setLoadingMessages] = useState(false);
  
  const messagesEndRef = useRef(null);

  // Fetch Messages when activePartner changes
  useEffect(() => {
    if (!activePartner) return;

    const fetchChatData = async () => {
      setLoadingMessages(true);
      try {
        const msgRes = await api.get(`/messages/${activePartner._id}`);
        setMessages(msgRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingMessages(false);
      }
    };
    fetchChatData();
  }, [activePartner]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Socket Setup
  useEffect(() => {
    const backendUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || "http://localhost:5000";
    socket = io(backendUrl);

    if (user) {
      socket.emit("setup", user);
      
      socket.on("message recieved", (newMessageRecieved) => {
        // If the message is from the active partner, add it
        setMessages(prev => {
          // Double check if we are actually chatting with senderId
          // React state closure here requires careful prev dependency
          if (activePartner && newMessageRecieved.senderId === activePartner._id) {
            return [...prev, newMessageRecieved];
          }
          return prev;
        });
      });
    }

    return () => {
       socket.disconnect();
    };
  }, [user, activePartner]);

  const sendMessage = async (e) => {
    if (e.key === "Enter" || e.type === "click") {
      e.preventDefault();
      if (!newMessage.trim() || !activePartner) return;

      try {
        const { data } = await api.post("/messages", {
          receiverId: activePartner._id,
          message: newMessage,
        });

        socket.emit("new message", data);
        setMessages([...messages, data]);
        setNewMessage("");
      } catch (error) {
        console.error("Error sending message", error);
      }
    }
  };

  return (
    <div className="max-w-6xl mx-auto h-[82vh] flex gap-6 animate-fade-in-up mt-2">
      {/* Left Pane: Connections List */}
      <div className={`glass-card flex flex-col w-full md:w-1/3 h-full overflow-hidden ${activePartner ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-5 border-b border-gray-100 dark:border-gray-800">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center">
            <MessageCircle className="mr-2 text-brand" size={24} />
            Messages
          </h2>
        </div>
        <div className="flex-grow overflow-y-auto p-3 space-y-2">
          {connectionsLoading ? (
            <div className="flex justify-center p-6">
              <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-solid border-brand border-r-transparent"></div>
            </div>
          ) : connections.length > 0 ? (
            connections.map(contact => (
              <button
                key={contact._id}
                onClick={() => setActivePartner(contact)}
                className={`w-full flex items-center p-3 rounded-xl transition-colors text-left ${activePartner?._id === contact._id ? 'bg-brand text-white dark:text-gray-900' : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-800 dark:text-gray-200'}`}
              >
                <div className={`p-2 rounded-full mr-3 ${activePartner?._id === contact._id ? 'bg-white/20 dark:bg-black/20' : 'bg-brand-subtle text-brand'}`}>
                  <User size={20} />
                </div>
                <div className="overflow-hidden">
                  <div className="font-semibold truncate">{contact.name}</div>
                  <div className={`text-xs truncate ${activePartner?._id === contact._id ? 'text-white/80 dark:text-gray-800' : 'text-gray-500 dark:text-gray-400'}`}>
                    Click to chat
                  </div>
                </div>
              </button>
            ))
          ) : (
            <div className="text-center p-6 text-gray-500 text-sm">
              No accepted connections yet. Explore MatchCards to connect!
            </div>
          )}
        </div>
      </div>

      {/* Right Pane: Active Chat Room */}
      <div className={`glass-card flex-col w-full md:w-2/3 h-full overflow-hidden ${activePartner ? 'flex' : 'hidden md:flex'}`}>
        {activePartner ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex items-center shadow-sm">
              <button 
                onClick={() => setActivePartner(null)} 
                className="md:hidden p-2 mr-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full"
              >
                <ArrowLeft size={20} />
              </button>
              <div className="bg-brand-subtle p-2 rounded-full mr-3 text-brand">
                <User size={20} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">{activePartner.name}</h2>
                <p className="text-xs text-green-500 font-medium">Connected Interface</p>
              </div>
            </div>

            {/* Chat Messages */}
            <div className="flex-grow p-6 overflow-y-auto space-y-4 relative">
              {loadingMessages ? (
                <div className="absolute inset-0 flex justify-center items-center bg-white/50 dark:bg-gray-900/50">
                  <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-solid border-brand border-r-transparent"></div>
                </div>
              ) : messages.length > 0 ? (
                messages.map((m) => (
                  <div key={m._id} className={`flex ${m.senderId === user._id ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl ${m.senderId === user._id ? 'bg-brand text-white dark:text-gray-900 rounded-br-none shadow-sm' : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-bl-none shadow-sm'}`}>
                      <p className="text-[15px] leading-relaxed break-words">{m.message}</p>
                      <p className={`text-[10px] mt-1 text-right ${m.senderId === user._id ? 'text-white/70 dark:text-gray-700' : 'text-gray-400'}`}>
                        {format(new Date(m.createdAt), 'p')}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex justify-center items-center h-full text-gray-500 dark:text-gray-400 text-sm">
                  <p>Start a conversation with {activePartner.name}!</p>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Chat Input */}
            <div className="p-4 border-t border-gray-100 dark:border-gray-800 bg-white/50 dark:bg-gray-900/50">
              <form className="flex space-x-2" onSubmit={sendMessage} onKeyDown={(e) => e.key === 'Enter' && sendMessage(e)}>
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type your message..."
                  className="flex-grow input-field bg-white dark:bg-gray-800 border-transparent focus:border-brand-light dark:focus:border-brand-dark pl-4 py-3 rounded-xl shadow-sm"
                />
                <button
                  type="button"
                  onClick={sendMessage}
                  disabled={!newMessage.trim()}
                  className="bg-brand text-white dark:text-gray-900 hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed w-14 rounded-xl transition-all shadow-sm flex items-center justify-center shrink-0"
                >
                  <Send size={18} />
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex flex-col justify-center items-center h-full text-gray-400 dark:text-gray-500">
            <MessageCircle size={64} className="mb-4 opacity-50 text-brand" />
            <p className="text-lg">Select a connection to start chatting</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Chat;
