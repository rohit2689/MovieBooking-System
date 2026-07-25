import { useState } from 'react';
import { login } from '../api/auth';

interface LoginProps {
    onLoginSuccess: (token: string) => void;
    onSwitchToSignup: () => void;
}

function Login({ onLoginSuccess, onSwitchToSignup }: LoginProps) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    async function handleLogin() {
        const result = await login(email, password);
        if (result.token) {
            onLoginSuccess(result.token);
        } else {
            setError(result.message || 'Login failed');
        }
    }

    return (
        <div className="login-container">
            <div className="login-card">
                <h2>Login</h2>
                <input
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
                <input
                    placeholder="Password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />
                <button onClick={handleLogin}>Login</button>
                {error && <p className="error-text">{error}</p>}
                <p className="toggle-text" onClick={onSwitchToSignup}>
                    New here? Sign up
                </p>
            </div>
        </div>
    );
}

export default Login;