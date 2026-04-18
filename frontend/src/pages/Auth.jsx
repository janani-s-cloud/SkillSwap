import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Navigate } from 'react-router-dom';
import { Code2, ArrowRight } from 'lucide-react';

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const { login, signup, user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    skillsHave: '',
    skillsWant: '',
    bio: ''
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  if (user) {
    return <Navigate to="/dashboard" />;
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isLogin) {
        await login(formData.email, formData.password);
      } else {
        const payload = {
          ...formData,
          skillsHave: formData.skillsHave.split(',').map(s => s.trim()).filter(Boolean),
          skillsWant: formData.skillsWant.split(',').map(s => s.trim()).filter(Boolean)
        };
        await signup(payload);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center py-12">
      <div className="glass-card w-full max-w-md p-8 animate-fade-in-up">
        <div className="flex flex-col items-center mb-8">
          <div className="bg-brand-subtle p-4 rounded-2xl mb-4 text-brand">
            <Code2 size={40} />
          </div>
          <h2 className="text-3xl font-bold text-center">
            {isLogin ? 'Welcome Back' : 'Join SkillSwap'}
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mt-2 text-center text-sm">
            {isLogin ? 'Enter your credentials to access your account.' : 'Create an account to start swapping skills today.'}
          </p>
        </div>

        {error && (
          <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 px-4 py-3 rounded-lg mb-6 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Name</label>
              <input type="text" name="name" value={formData.name} onChange={handleChange} className="input-field" required />
            </div>
          )}
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} className="input-field" required />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Password</label>
            <input type="password" name="password" value={formData.password} onChange={handleChange} className="input-field" required minLength="6" />
          </div>

          {!isLogin && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Skills You Have (comma separated)</label>
                <input type="text" name="skillsHave" value={formData.skillsHave} onChange={handleChange} placeholder="e.g. React, Node.js, Design" className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Skills You Want (comma separated)</label>
                <input type="text" name="skillsWant" value={formData.skillsWant} onChange={handleChange} placeholder="e.g. Python, Marketing, SEO" className="input-field" />
              </div>
            </>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full flex justify-center items-center py-3 mt-6">
            {loading ? 'Please wait...' : (isLogin ? 'Sign In' : 'Create Account')}
            {!loading && <ArrowRight size={18} className="ml-2" />}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button 
            onClick={() => { setIsLogin(!isLogin); setError(null); }} 
            className="text-brand hover:underline text-sm font-medium"
            type="button"
          >
            {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Log in'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Auth;
