import React, { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../api/axios';
import { Save } from 'lucide-react';

const Profile = () => {
  const { user, refreshProfile } = useContext(AuthContext);
  const [formData, setFormData] = useState({
    name: '',
    bio: '',
    skillsHave: '',
    skillsWant: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        bio: user.bio || '',
        skillsHave: user.skillsHave?.join(', ') || '',
        skillsWant: user.skillsWant?.join(', ') || ''
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setSuccess(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...formData,
        skillsHave: formData.skillsHave.split(',').map(s => s.trim()).filter(Boolean),
        skillsWant: formData.skillsWant.split(',').map(s => s.trim()).filter(Boolean)
      };
      await api.put('/users/profile', payload);
      await refreshProfile();
      setSuccess(true);
    } catch (err) {
      console.error(err);
      alert('Error updating profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto animate-fade-in-up">
      <div className="glass-card p-8">
        <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-4">Edit Profile</h1>
        
        {success && (
          <div className="bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 text-green-600 dark:text-green-400 px-4 py-3 rounded-lg mb-6 text-sm">
            Profile updated successfully!
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email (Read Only)</label>
            <input type="email" value={user?.email || ''} readOnly className="input-field bg-gray-100 dark:bg-gray-800 text-gray-500 cursor-not-allowed" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
            <input type="text" name="name" value={formData.name} onChange={handleChange} className="input-field" required />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Bio</label>
            <textarea 
              name="bio" 
              value={formData.bio} 
              onChange={handleChange} 
              rows="4" 
              placeholder="Tell others a bit about yourself..."
              className="input-field resize-none"
            ></textarea>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Skills You Have (comma separated)</label>
            <input type="text" name="skillsHave" value={formData.skillsHave} onChange={handleChange} className="input-field" placeholder="e.g. React, Web Design, Spanish" />
            <p className="text-xs text-gray-500 mt-1">These are the skills others can reach out to you for help with.</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Skills You Want (comma separated)</label>
            <input type="text" name="skillsWant" value={formData.skillsWant} onChange={handleChange} className="input-field" placeholder="e.g. Python, Piano, Cooking" />
            <p className="text-xs text-gray-500 mt-1">These determines your suggested matches.</p>
          </div>

          <div className="pt-4 flex justify-end">
            <button type="submit" disabled={loading} className="btn-primary flex items-center px-6 shadow-md">
              {loading ? 'Saving...' : (
                <>
                  <Save size={18} className="mr-2" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile;
