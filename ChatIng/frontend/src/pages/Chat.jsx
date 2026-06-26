import React, { useState, useEffect, useContext, useRef } from 'react';
import { useParams } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import api from '../config/api';

const Chat = () => {
    const { receiverId } = useParams(); // URL se friend ki ID lenge
    const { user, authTokens } = useContext(AuthContext);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const socketRef = useRef(null);
    const scrollRef = useRef();

    // 1. WebSocket Connection Setup
    useEffect(() => {
        // WebSocket URL (Receiver ID ke saath)
        const wsUrl = `ws://127.0.0.1:8000/ws/chat/${receiverId}/?token=${authTokens.access}`;
        socketRef.current = new WebSocket(wsUrl);

        socketRef.current.onmessage = (e) => {
            const data = JSON.parse(e.data);
            setMessages((prev) => [...prev, {
                content: data.message,
                sender_email: data.sender_email
            }]);
        };

        socketRef.current.onclose = () => console.log("WebSocket Closed");

        return () => {
            socketRef.current.close();
        };
    }, [receiverId]);

    // 2. Chat History Load Karein (Optional - Database se purane messages)
    useEffect(() => {
        const fetchMessages = async () => {
            try {
                const res = await api.get(`/messages/${receiverId}/`);
                setMessages(res.data);
            } catch (err) {
                console.log("History load nahi ho payi");
            }
        };
        fetchMessages();
    }, [receiverId]);

    // Auto scroll to bottom
    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    // 3. Message Send Function
    const sendMessage = (e) => {
        e.preventDefault();
        if (input.trim() && socketRef.current) {
            socketRef.current.send(JSON.stringify({
                'message': input
            }));
            setInput("");
        }
    };

    return (
        <div className="flex flex-col h-screen bg-gray-50">
            {/* Header */}
            <div className="p-4 bg-white shadow-sm border-b flex items-center">
                <h2 className="text-lg font-bold text-gray-700">Chatting with ID: {receiverId}</h2>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((msg, index) => (
                    <div 
                        key={index} 
                        className={`flex ${msg.sender_email === user.email ? 'justify-end' : 'justify-start'}`}
                    >
                        <div className={`max-w-xs px-4 py-2 rounded-lg shadow-sm ${
                            msg.sender_email === user.email 
                            ? 'bg-blue-600 text-white rounded-br-none' 
                            : 'bg-white text-gray-800 border rounded-bl-none'
                        }`}>
                            <p className="text-sm">{msg.content}</p>
                        </div>
                    </div>
                ))}
                <div ref={scrollRef} />
            </div>

            {/* Input Area */}
            <form onSubmit={sendMessage} className="p-4 bg-white border-t flex gap-2">
                <input 
                    type="text" 
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 p-2 border rounded-full px-4 outline-none focus:border-blue-500"
                />
                <button 
                    type="submit"
                    className="bg-blue-600 text-white p-2 px-6 rounded-full hover:bg-blue-700 transition"
                >
                    Send
                </button>
            </form>
        </div>
    );
};

export default Chat;