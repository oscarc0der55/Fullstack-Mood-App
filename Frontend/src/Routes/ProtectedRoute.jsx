import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/UseAuth';

export default function ProtectedRoute({children}) {
    const { status } = useAuth();

    if (status === 'loading') {
        return <div>Loading...</div>;
    }

    if (status === 'error') {
        return <div>Unable to verify your session. Please try again.</div>;
    }

    if (status === 'unauthenticated') {
        return <Navigate to="/" replace />;
    }

    return children;
}