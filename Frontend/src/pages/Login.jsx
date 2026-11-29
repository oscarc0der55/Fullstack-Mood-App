import {useState} from 'react';
import { loginWithCookie} from '../connection/AuthConnection';
import {useNavigate} from 'react-router-dom';
import { useAuth } from '../context/UseAuth';
import './Login.css';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();
    const { refreshUser } = useAuth();

    async function handleSubmit(e){
        e.preventDefault();
        await loginWithCookie(email, password);
        const user = await refreshUser();

    if (user.role === 'Admin') {
        navigate('/admin-home', { replace: true });
    } else {
        navigate('/user-home', { replace: true });
    }
    }

    return (
        <main className="login-page">
            <div className="login-content">
                <h1>Fullstack Mood App</h1>
                <form className="login-form" onSubmit={handleSubmit}>
                    <input type ="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required />
                    <input type ="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" required />
                    <button className="app-button login-form__button" type="submit">Login</button>
                </form>
            </div>
        </main>
    )
}