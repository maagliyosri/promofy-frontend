import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Logo from '../components/Logo';
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react';
import { forgotPassword } from '../services/passwordResetService';

const ForgotPassword: React.FC = () => {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await forgotPassword(email);
      setSuccess(true);
    } catch (err: any) {
      setError(err.message || t('failedToSendResetEmail') || 'Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-purple-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-green-500 to-emerald-500 p-6 text-center">
            <CheckCircle className="h-16 w-16 text-white mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-white">{t('checkYourEmail') || 'Check Your Email'}</h1>
          </div>

          <div className="p-6 space-y-4">
            <p className="text-gray-600 text-center">
              {t('resetEmailSent') || `We've sent a password reset code to`}
            </p>
            <p className="text-center font-semibold text-gray-900">{email}</p>
            <p className="text-gray-600 text-center text-sm">
              {t('resetCodeExpiry') || 'The code will expire in 15 minutes.'}
            </p>

            <Link
              to="/reset-password"
              className="block w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 px-4 rounded-lg font-medium hover:from-purple-600 hover:to-pink-600 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition-all duration-200 text-center"
            >
              {t('enterResetCode') || 'Enter Reset Code'}
            </Link>

            <Link
              to="/login"
              className="flex items-center justify-center text-purple-600 hover:text-purple-700 font-medium mt-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t('backToLogin') || 'Back to Login'}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-purple-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-6 text-center">
          <div className="flex justify-center mb-4">
            <Logo textClassName="text-2xl font-bold text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">
            {t('forgotPassword') || 'Forgot Password?'}
          </h1>
          <p className="text-purple-100">
            {t('forgotPasswordSubtitle') || "No worries, we'll send you reset instructions"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('emailAddress') || 'Email Address'}
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                placeholder={t('enterEmail') || 'Enter your email'}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 px-4 rounded-lg font-medium hover:from-purple-600 hover:to-pink-600 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? t('sending') || 'Sending...' : t('sendResetCode') || 'Send Reset Code'}
          </button>

          <Link
            to="/login"
            className="flex items-center justify-center text-purple-600 hover:text-purple-700 font-medium"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t('backToLogin') || 'Back to Login'}
          </Link>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;