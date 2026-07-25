import { useState } from 'react';
import { signup } from '../api/auth';

interface SignupProps {
    onSignupSuccess: () => void;
    onSwitchToLogin: () => void;
}

function Signup({ onSignupSuccess, onSwitchToLogin }: SignupProps) {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    async function handleSignup() {
        const result = await signup(name, email, password);
        if (result.type === 'SUCCES' || result.type === 'SUCCESS') {
            onSignupSuccess();
        } else {
            setError(result.message || 'Signup failed');
        }
    }

    return (
        <div className="login-container">
            <div className="login-card">
                <h2>Sign Up</h2>
                <input
                    placeholder="Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />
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
                <button onClick={handleSignup}>Sign Up</button>
                {error && <p className="error-text">{error}</p>}
                <p className="toggle-text" onClick={onSwitchToLogin}>
                    Already have an account? Login
                </p>
            </div>
        </div>
    );
}

export default Signup;