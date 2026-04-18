import React, { useContext } from 'react';
import { User, CheckCircle, Code } from 'lucide-react';
import { ConnectionContext } from '../context/ConnectionContext';

const MatchCard = ({ user, onAction, actionIcon }) => {
  const { pendingSent, pendingIncoming, accepted, refreshConnections } = useContext(ConnectionContext);
  const [loading, setLoading] = React.useState(false);

  const isAccepted = accepted.has(user._id);
  const isPendingSent = pendingSent.has(user._id);
  const isPendingIncoming = pendingIncoming.has(user._id);
  const isConnectedOrPending = isAccepted || isPendingSent || isPendingIncoming;

  const handleAction = async () => {
    setLoading(true);
    await onAction(user._id);
    refreshConnections(); // Update context naturally
    setLoading(false);
  };

  let actionLabel = "Send Request";
  let actionColor = "btn-primary";
  let disabledAction = false;

  if (isAccepted) {
    actionLabel = "Already Connected";
    actionColor = "bg-gray-400 dark:bg-gray-700 text-white cursor-not-allowed";
    disabledAction = true;
  } else if (isPendingSent || isPendingIncoming) {
    actionLabel = isPendingIncoming ? "Pending (Check Connections)" : "Request Sent";
    actionColor = "bg-amber-500 hover:bg-amber-600 text-white cursor-not-allowed";
    disabledAction = true;
  }

  return (
    <div className="glass-card p-6 flex flex-col h-full transform transition-transform duration-300 hover:-translate-y-1">
      <div className="flex items-center mb-4">
        <div className="bg-brand-subtle p-3 rounded-full mr-4 text-brand shadow-sm">
          <User size={24} />
        </div>
        <div>
          <h3 className="text-xl font-bold">{user.name}</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 truncate w-48">{user.email}</p>
        </div>
      </div>
      
      {user.bio ? (
        <p className="text-gray-700 dark:text-gray-300 mb-6 flex-grow italic text-sm border-l-2 border-brand pl-3">
          "{user.bio}"
        </p>
      ) : <div className="flex-grow"></div>}

      <div className="mb-4">
        <div className="flex items-center text-sm font-semibold mb-2">
          <CheckCircle size={16} className="text-green-500 mr-1" />
          <span>Skills they have:</span>
        </div>
        <div className="flex flex-wrap gap-2 min-h-[32px]">
          {user.skillsHave?.length ? user.skillsHave.map((skill, idx) => (
            <span key={idx} className="bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 text-xs px-3 py-1 rounded-full border border-green-200 dark:border-green-800/50">
              {skill}
            </span>
          )) : <span className="text-sm text-gray-500">None listed</span>}
        </div>
      </div>

      <div className="mb-6">
        <div className="flex items-center text-sm font-semibold mb-2">
          <Code size={16} className="text-brand mr-1" />
          <span>Skills they want:</span>
        </div>
        <div className="flex flex-wrap gap-2 min-h-[32px]">
          {user.skillsWant?.length ? user.skillsWant.map((skill, idx) => (
            <span key={idx} className="bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 text-xs px-3 py-1 rounded-full border border-blue-200 dark:border-blue-800/50">
              {skill}
            </span>
          )) : <span className="text-sm text-gray-500">None listed</span>}
        </div>
      </div>

      {onAction && (
        <button 
          onClick={handleAction} 
          disabled={loading || disabledAction}
          className={`mt-auto flex items-center justify-center py-2.5 px-4 rounded-xl text-sm transition-colors shadow-sm ${disabledAction ? actionColor : 'btn-primary'}`}
        >
          {loading ? 'Processing...' : (
             <>
               {actionLabel}
               {!disabledAction && actionIcon && <span className="ml-2">{actionIcon}</span>}
             </>
          )}
        </button>
      )}
    </div>
  );
};

export default MatchCard;
