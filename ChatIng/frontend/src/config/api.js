import axios from 'axios';

const api = axios.create({
    baseURL: 'http://127.0.0.1:8000/chat',
});

// Request Interceptor: Har request se pehle Access Token check karega
api.interceptors.request.use(
    (config) => {
        const tokens = JSON.parse(localStorage.getItem("authTokens")); 
        if (tokens?.access) {
            config.headers.Authorization = `Bearer ${tokens.access}`;
        }
        return config;
    },
    //     const tokens = JSON.parse(localStorage.getItem("tokens"));
    //     if (tokens?.access) {
    //         config.headers.Authorization = `Bearer ${tokens.access}`;
    //     }
    //     return config;
    // },
    (error) => {
        return Promise.reject(error);
    }
);

export default api;