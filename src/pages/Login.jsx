import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthForm from '../components/AuthForm';

const Login = () => {
    const [isLogin, setIsLogin] = useState(true);
    const { login, signup } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (formData) => {
        let result;
        
        if (isLogin) {
            result = await login(formData.email, formData.password);
        } else {
            result = await signup(formData.username, formData.email, formData.password);
        }

        if (result.success) {
            navigate('/');
        }

        return result;
    };

    return (
        <div className="auth-page">
            <div className="auth-container">
                <h1>Instagram Clone</h1>
                <AuthForm 
                    isLogin={isLogin} 
                    onSubmit={handleSubmit} 
                />
                <p>
                    {isLogin ? "Don't have an account? " : "Already have an account? "}
                    <button 
                        onClick={() => setIsLogin(!isLogin)}
                        className="switch-btn"
                    >
                        {isLogin ? 'Sign Up' : 'Log In'}
                    </button>
                </p>
                <Link to="/" className="back-link">Back to Home</Link>
            </div>
        </div>
    );
};

export default Login;