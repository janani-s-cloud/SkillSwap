import React from 'react';
import { User, Clock, CheckCircle, XCircle } from 'lucide-react';

const RequestCard = ({ request, type, onAccept, onReject }) => {
  const displayUser = type === 'incoming' ? request.sender : request.receiver;
  const isPending = request.status === 'pending';

  return (
    <div className="glass-card p-5 flex flex-col md:flex-row justify-between items-start md:items-center transform transition-transform duration-300 hover:-translate-y-1">
      <div className="flex items-center mb-4 md:mb-0">
        <div className="bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 p-3 rounded-full mr-4 text-gray-600 dark:text-gray-300 shadow-sm">
          <User size={24} />
        </div>
        <div>
          <h3 className="text-lg font-bold">{displayUser?.name}</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">{displayUser?.email}</p>
        </div>
      </div>
      
      <div className="flex flex-col md:items-end w-full md:w-auto">
        <div className="flex items-center mb-3 md:mb-2">
           <span className="text-sm font-medium mr-2 text-gray-600 dark:text-gray-300">Status:</span>
           {request.status === 'pending' && <span className="flex items-center text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-2.5 py-1 rounded-md text-xs font-semibold border border-amber-200 dark:border-amber-800/50"><Clock size={14} className="mr-1" /> Pending</span>}
           {request.status === 'accepted' && <span className="flex items-center text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-2.5 py-1 rounded-md text-xs font-semibold border border-green-200 dark:border-green-800/50"><CheckCircle size={14} className="mr-1" /> Accepted</span>}
           {request.status === 'rejected' && <span className="flex items-center text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-2.5 py-1 rounded-md text-xs font-semibold border border-red-200 dark:border-red-800/50"><XCircle size={14} className="mr-1" /> Rejected</span>}
        </div>
        
        {type === 'incoming' && isPending && (
          <div className="flex space-x-2 w-full md:w-auto mt-2 md:mt-0">
            <button onClick={() => onAccept(request._id)} className="flex-1 md:flex-none py-1.5 px-4 text-sm font-semibold rounded-lg shadow-sm transition-colors text-white bg-green-600 hover:bg-green-700">Accept</button>
            <button onClick={() => onReject(request._id)} className="flex-1 md:flex-none py-1.5 px-4 text-sm font-semibold rounded-lg shadow-sm transition-colors text-white bg-red-500 hover:bg-red-600 border border-transparent">Reject</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default RequestCard;
