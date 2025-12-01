import React, { useState } from 'react';
import axios from 'axios';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post(`${API}/auth/login`, { email, password });
      toast.success('Login successful!');
      onLogin(response.data.user, response.data.access_token);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0b] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-gradient-to-br from-[#18181b] to-[#121214] border border-[#27272a] rounded-2xl p-8 shadow-2xl">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-white mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              Roadmap System
            </h1>
            <p className="text-[#a1a1aa]">Sign in to manage your projects</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-[#e4e4e7]">Email</Label>
              <Input
                id="email"
                type="email"
                data-testid="login-email-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-[#18181b] border-[#3f3f46] text-white placeholder:text-[#71717a] focus:border-[#3b82f6] focus:ring-[#3b82f6]"
                placeholder="admin@roadmap.com"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-[#e4e4e7]">Password</Label>
              <Input
                id="password"
                type="password"
                data-testid="login-password-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="bg-[#18181b] border-[#3f3f46] text-white placeholder:text-[#71717a] focus:border-[#3b82f6] focus:ring-[#3b82f6]"
                placeholder="Enter your password"
              />
            </div>

            <Button
              type="submit"
              data-testid="login-submit-button"
              disabled={loading}
              className="w-full bg-[#3b82f6] hover:bg-[#2563eb] text-white font-medium h-11 rounded-lg"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          <div className="mt-6 p-4 bg-[#18181b] border border-[#27272a] rounded-lg">
            <p className="text-xs text-[#a1a1aa] mb-2">Default credentials:</p>
            <p className="text-xs text-[#e4e4e7] font-mono">Email: admin@roadmap.com</p>
            <p className="text-xs text-[#e4e4e7] font-mono">Password: admin123</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;