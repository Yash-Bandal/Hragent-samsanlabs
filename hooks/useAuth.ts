import { useState, useEffect } from 'react';
import Cookies from 'js-cookie';

export const useAuth = () => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    useEffect(() => {
        const token = Cookies.get('access_token');
        setIsAuthenticated(!!token);
    }, []);

    const getAccessToken = async (): Promise<string | null> => {
        return Cookies.get('access_token') || null;
    };

    return { isAuthenticated, getAccessToken };
};
