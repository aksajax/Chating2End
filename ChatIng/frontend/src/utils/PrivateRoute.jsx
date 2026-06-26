import { Navigate, Outlet } from 'react-router-dom';
import { useContext } from 'react';
import AuthContext from '../context/AuthContext';

const PrivateRoute = () => {
    let { user } = useContext(AuthContext);

    // Agar user logged in nahi hai toh login page par bhej do
    // 'Outlet' ka matlab hai ki agar user hai toh child component (Dashboard) dikhao
    return user ? <Outlet /> : <Navigate to="/login" />;
};

export default PrivateRoute;