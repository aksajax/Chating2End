import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../config/api';

const Sidebar = () => {
    const [friends, setFriends] = useState([]);
    const [pending, setPending] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchEmail, setSearchEmail] = useState("");
    const [searchResults, setSearchResults] = useState([]);
    const navigate = useNavigate();

    // 1. Data Load Function (Friends aur Pending Requests dono fetch karega)
    const loadData = async () => {
        try {
            const [friendsRes, pendingRes] = await Promise.all([
                api.get('/accepted-friends/'),
                api.get('/requests/list/')
            ]);
            setFriends(friendsRes.data);
            setPending(pendingRes.data);
        } catch (err) {
            console.error("Sidebar data load nahi ho paaya", err);
        }
    };

    useEffect(() => {
        loadData();
        // Har 10 second mein pending requests check karne ke liye (Optional)
        const interval = setInterval(loadData, 10000);
        return () => clearInterval(interval);
    }, []);

    // 2. Request Accept/Reject karne ki logic
    const handleProcessRequest = async (id, action) => {
        try {
            await api.post(`/requests/${id}/process/`, { action });
            loadData(); // Success ke baad list refresh karein
        } catch (err) {
            alert("Request process nahi ho paayi");
        }
    };

    // 3. User Search Logic
    const handleSearch = async (e) => {
        e.preventDefault();
        try {
            const res = await api.get(`/search/?email=${searchEmail}`);
            setSearchResults(res.data);
        } catch (err) {
            console.error("Search error", err);
        }
    };

    // 4. Nayi Friend Request Bhejna
    const sendRequest = async (receiverId) => {
        try {
            await api.post('/requests/', { receiver_id: receiverId });
            alert("Request Sent Successfully!");
            setIsModalOpen(false);
            setSearchEmail("");
            setSearchResults([]);
        } catch (err) {
            alert("Request already sent or error occurred");
        }
    };

    return (
        <div className="w-80 h-screen bg-white border-r flex flex-col shadow-xl z-10">
            {/* --- Header --- */}
            <div className="p-5 border-b bg-blue-700 text-white flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">ChatIng</h1>
                    <p className="text-[10px] opacity-80 uppercase tracking-widest">Real-time Connect</p>
                </div>
                <button 
                    onClick={() => setIsModalOpen(true)}
                    className="bg-white text-blue-700 rounded-full w-9 h-9 flex items-center justify-center font-bold shadow-md hover:scale-105 transition-transform"
                    title="Find Friends"
                >
                    +
                </button>
            </div>

            {/* --- Sidebar Content Area --- */}
            <div className="flex-1 overflow-y-auto custom-scrollbar">
                
                {/* --- Pending Requests Section --- */}
                {pending.length > 0 && (
                    <div className="bg-orange-50 p-3 border-b border-orange-100">
                        <p className="text-[11px] font-bold text-orange-700 mb-3 px-1 uppercase tracking-wider">Pending Requests ({pending.length})</p>
                        <div className="space-y-2">
                            {pending.map(req => (
                                <div key={req.id} className="p-3 bg-white border border-orange-200 rounded-xl flex flex-col gap-2 shadow-sm">
                                    <span className="text-xs font-semibold text-gray-700 truncate">{req.sender_email}</span>
                                    <div className="flex gap-2">
                                        <button 
                                            onClick={() => handleProcessRequest(req.id, 'accepted')} 
                                            className="flex-1 bg-green-500 hover:bg-green-600 text-white text-[11px] py-1.5 rounded-lg transition"
                                        >
                                            Accept
                                        </button>
                                        <button 
                                            onClick={() => handleProcessRequest(req.id, 'rejected')} 
                                            className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 text-[11px] py-1.5 rounded-lg transition"
                                        >
                                            Decline
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* --- Friends List Section --- */}
                <div className="p-2">
                    <p className="text-[11px] font-bold text-gray-400 my-3 px-2 uppercase tracking-wider">Messages</p>
                    {friends.length > 0 ? (
                        friends.map(friend => (
                            <div 
                                key={friend.id} 
                                onClick={() => navigate(`/chat/${friend.id}`)}
                                className="group p-3 mb-1 rounded-2xl hover:bg-blue-50 cursor-pointer flex items-center gap-3 transition-all duration-200 border border-transparent hover:border-blue-100"
                            >
                                <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-sm group-hover:shadow-md transition-all">
                                    {friend.first_name ? friend.first_name[0].toUpperCase() : 'U'}
                                </div>
                                <div className="overflow-hidden flex-1">
                                    <p className="font-bold text-gray-800 text-sm truncate">
                                        {friend.first_name} {friend.last_name}
                                    </p>
                                    <p className="text-xs text-gray-400 truncate group-hover:text-blue-500">
                                        Click to start chatting
                                    </p>
                                </div>
                                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            </div>
                        ))
                    ) : (
                        <div className="py-20 text-center">
                            <div className="text-4xl mb-3">💬</div>
                            <p className="text-gray-400 text-sm">No conversations yet.</p>
                            <button 
                                onClick={() => setIsModalOpen(true)}
                                className="text-blue-600 text-xs font-bold mt-2 hover:underline"
                            >
                                Find someone to chat
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* --- User Profile (Bottom) --- */}
            <div className="p-4 border-t bg-gray-50 flex items-center gap-3">
                <div className="w-8 h-8 bg-gray-300 rounded-full"></div>
                <div className="flex-1 overflow-hidden">
                    <p className="text-xs font-bold text-gray-700 truncate">Settings & Profile</p>
                </div>
            </div>

            {/* --- Search Modal --- */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
                    <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="p-6 bg-blue-600 text-white">
                            <h2 className="text-xl font-bold">Search Friends</h2>
                            <p className="text-xs opacity-80">Connect with people via email</p>
                        </div>
                        
                        <div className="p-6">
                            <form onSubmit={handleSearch} className="flex gap-2 mb-6">
                                <input 
                                    type="email" 
                                    required
                                    className="flex-1 border border-gray-200 p-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all"
                                    placeholder="friend@example.com"
                                    value={searchEmail}
                                    onChange={(e) => setSearchEmail(e.target.value)}
                                />
                                <button 
                                    type="submit"
                                    className="bg-blue-600 text-white px-4 rounded-xl font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-200"
                                >
                                    Go
                                </button>
                            </form>

                            <div className="max-h-60 overflow-y-auto space-y-3 pr-1">
                                {searchResults.length > 0 ? (
                                    searchResults.map(user => (
                                        <div key={user.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-2xl border border-gray-100 hover:border-blue-200 transition">
                                            <div className="overflow-hidden pr-2">
                                                <p className="text-xs font-bold text-gray-800 truncate">{user.email}</p>
                                                <p className="text-[10px] text-gray-500">{user.first_name} {user.last_name}</p>
                                            </div>
                                            <button 
                                                onClick={() => sendRequest(user.id)}
                                                className="bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold px-4 py-2 rounded-lg transition"
                                            >
                                                Add
                                            </button>
                                        </div>
                                    ))
                                ) : (
                                    searchEmail && <p className="text-center text-gray-400 text-xs py-4">Search for a user to add them.</p>
                                )}
                            </div>

                            <button 
                                onClick={() => { setIsModalOpen(false); setSearchResults([]); setSearchEmail(""); }}
                                className="mt-6 w-full py-2 text-gray-400 text-sm font-bold hover:text-gray-600 transition"
                            >
                                Close Window
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Sidebar;