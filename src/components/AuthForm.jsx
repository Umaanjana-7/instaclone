import React, { useState } from 'react';
// import './AuthForm.css';

const AuthForm = ({ isLogin, onSubmit }) => {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    const validateForm = () => {
        const newErrors = {};

        if (!isLogin && !formData.username.trim()) {
            newErrors.username = 'Username is required';
        }

        if (!formData.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Email is invalid';
        }

        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
        }

        if (!isLogin && formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }

        return newErrors;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        // Clear error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        const validationErrors = validateForm();
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setIsSubmitting(true);
        
        try {
            const submitData = isLogin 
                ? { email: formData.email, password: formData.password }
                : { 
                    username: formData.username, 
                    email: formData.email, 
                    password: formData.password 
                };
            
            const result = await onSubmit(submitData);
            
            if (!result.success) {
                setErrors({ general: result.error });
            }
        } catch (error) {
            setErrors({ general: 'Something went wrong. Please try again.' });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDemoLogin = async (e) => {
        e.preventDefault();
        
        const demoData = {
            email: 'demo@example.com',
            password: 'demo123'
        };
        
        const result = await onSubmit(demoData);
        if (!result.success) {
            setErrors({ general: result.error });
        }
    };

    return (
        <form onSubmit={handleSubmit} className="auth-form" noValidate>
            {errors.general && (
                <div className="error-message general-error">
                    {errors.general}
                </div>
            )}

            {/* Username Field (Only for Signup) */}
            {!isLogin && (
                <div className="form-group">
                    <label htmlFor="username">Username</label>
                    <input
                        type="text"
                        id="username"
                        name="username"
                        value={formData.username}
                        onChange={handleChange}
                        placeholder="Enter your username"
                        className={errors.username ? 'error' : ''}
                        disabled={isSubmitting}
                    />
                    {errors.username && (
                        <span className="error-text">{errors.username}</span>
                    )}
                </div>
            )}

            {/* Email Field */}
            <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    className={errors.email ? 'error' : ''}
                    disabled={isSubmitting}
                />
                {errors.email && (
                    <span className="error-text">{errors.email}</span>
                )}
            </div>

            {/* Password Field */}
            <div className="form-group">
                <label htmlFor="password">Password</label>
                <input
                    type="password"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    className={errors.password ? 'error' : ''}
                    disabled={isSubmitting}
                />
                {errors.password && (
                    <span className="error-text">{errors.password}</span>
                )}
            </div>

            {/* Confirm Password Field (Only for Signup) */}
            {!isLogin && (
                <div className="form-group">
                    <label htmlFor="confirmPassword">Confirm Password</label>
                    <input
                        type="password"
                        id="confirmPassword"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        placeholder="Confirm your password"
                        className={errors.confirmPassword ? 'error' : ''}
                        disabled={isSubmitting}
                    />
                    {errors.confirmPassword && (
                        <span className="error-text">{errors.confirmPassword}</span>
                    )}
                </div>
            )}

            {/* Submit Button */}
            <button 
                type="submit" 
                className="submit-btn"
                disabled={isSubmitting}
            >
                {isSubmitting ? (
                    <span className="spinner"></span>
                ) : (
                    isLogin ? 'Log In' : 'Sign Up'
                )}
            </button>

            {/* Divider */}
            <div className="divider">
                <span>OR</span>
            </div>

            {/* Demo Login Button */}
            <button 
                type="button" 
                onClick={handleDemoLogin}
                className="demo-btn"
                disabled={isSubmitting}
            >
                {isSubmitting ? 'Loading...' : 'Demo Login'}
            </button>

            {/* Terms and Conditions (Signup only) */}
            {!isLogin && (
                <div className="terms">
                    <p>
                        By signing up, you agree to our{' '}
                        <a href="/terms" className="terms-link">Terms</a>,{' '}
                        <a href="/privacy" className="terms-link">Privacy Policy</a>{' '}
                        and{' '}
                        <a href="/cookies" className="terms-link">Cookies Policy</a>.
                    </p>
                </div>
            )}

            {/* Forgot Password (Login only) */}
            {isLogin && (
                <div className="forgot-password">
                    <a href="/forgot-password" className="forgot-link">
                        Forgot password?
                    </a>
                </div>
            )}
        </form>
    );
};

export default AuthForm;