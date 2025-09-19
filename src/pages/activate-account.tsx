import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { activateAccount } from '../services/activate-account';

type Status = 'loading' | 'success' | 'error' | 'invalid-token';

const ActivateAccountPage = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [status, setStatus] = useState<Status>('loading');
    const [message, setMessage] = useState('');
    const [countdown, setCountdown] = useState(3);

    useEffect(() => {
        const token = searchParams.get('token');
        
        // Enhanced token validation
        if (!token) {
            setStatus('invalid-token');
            setMessage('Activation token is missing from the URL.');
            return;
        }

        if (token.trim() === '') {
            setStatus('invalid-token');
            setMessage('Activation token is empty.');
            return;
        }

        // Optional: Validate token format (if you have specific requirements)
        if (!/^\d{6}$/.test(token)) {
            setStatus('invalid-token');
            setMessage('Invalid token format. Expected a 6-digit code.');
            return;
        }

        // Proceed with activation
        activateAccount(token)
            .then((response) => {
                setStatus('success');
                setMessage(response.message || 'Your account has been activated successfully!');
                
                // Start countdown for redirect
                const countdownInterval = setInterval(() => {
                    setCountdown((prev) => {
                        if (prev <= 1) {
                            clearInterval(countdownInterval);
                            navigate('/login');
                            return 0;
                        }
                        return prev - 1;
                    });
                }, 1000);

                return () => clearInterval(countdownInterval);
            })
            .catch((error) => {
                setStatus('error');
                setMessage(error.message || 'Activation failed. The token may be invalid or expired.');
                console.error('Activation error:', error);
            });
    }, [searchParams, navigate]);

    const renderContent = () => {
        switch (status) {
            case 'loading':
                return (
                    <div className="text-center">
                        <div className="spinner-border text-primary mb-3" role="status">
                            <span className="sr-only">Loading...</span>
                        </div>
                        <p className="text-lg">Activating your account...</p>
                        <p className="text-sm text-gray-600">Please wait while we verify your account.</p>
                    </div>
                );

            case 'success':
                return (
                    <div className="text-center text-green-600">
                        <div className="text-6xl mb-4">✅</div>
                        <h2 className="text-2xl font-bold mb-4">Account Activated!</h2>
                        <p className="text-lg mb-4">{message}</p>
                        <p className="text-sm text-gray-600 mb-4">
                            Redirecting to login in {countdown} seconds...
                        </p>
                        <Link 
                            to="/login" 
                            className="inline-block bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
                        >
                            Go to Login Now
                        </Link>
                    </div>
                );

            case 'invalid-token':
                return (
                    <div className="text-center text-red-600">
                        <div className="text-6xl mb-4">❌</div>
                        <h2 className="text-2xl font-bold mb-4">Invalid Activation Link</h2>
                        <p className="text-lg mb-4">{message}</p>
                        <div className="space-y-2">
                            <p className="text-sm text-gray-600">
                                Please check your email for the correct activation link.
                            </p>
                            <div className="flex justify-center space-x-4 mt-4">
                                <Link 
                                    to="/login" 
                                    className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
                                >
                                    Go to Login
                                </Link>
                                <Link 
                                    to="/register" 
                                    className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded"
                                >
                                    Register Again
                                </Link>
                            </div>
                        </div>
                    </div>
                );

            case 'error':
                return (
                    <div className="text-center text-red-600">
                        <div className="text-6xl mb-4">⚠️</div>
                        <h2 className="text-2xl font-bold mb-4">Activation Failed</h2>
                        <p className="text-lg mb-4">{message}</p>
                        <div className="space-y-2">
                            <p className="text-sm text-gray-600">
                                This could happen if the token has expired or has already been used.
                            </p>
                            <div className="flex justify-center space-x-4 mt-4">
                                <Link 
                                    to="/login" 
                                    className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
                                >
                                    Try Login
                                </Link>
                                <Link 
                                    to="/register" 
                                    className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded"
                                >
                                    Register Again
                                </Link>
                            </div>
                        </div>
                    </div>
                );

            default:
                return null;
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-lg shadow-md">
                <div>
                    <h1 className="text-center text-3xl font-extrabold text-gray-900 mb-8">
                        Account Activation
                    </h1>
                    {renderContent()}
                </div>
            </div>
        </div>
    );
};

export default ActivateAccountPage;