import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL;
if (!API_URL) {
    console.warn('NEXT_PUBLIC_API_URL is not defined in environment variables. API calls may fail.');
}

export interface ChatMessage {
    query: string;
    session_id?: string;
    user_id?: string;
    contract_id?: string;
}

export interface AgentStatus {
    agent_name: string;
    status: string;
    message?: string;
}

export interface ChatResponse {
    success: boolean;
    session_id: string;
    response: string;
    agent_timeline: AgentStatus[];
    execution_time: number;
}

export interface HealthResponse {
    status: string;
    version: string;
    agents_available: string[];
}

export interface AgentInfo {
    name: string;
    description: string;
    capabilities: string[];
}

const api = axios.create({
    baseURL: API_URL,
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const apiService = {
    // Health check
    async checkHealth(): Promise<HealthResponse> {
        const response = await api.get<HealthResponse>('/health');
        return response.data;
    },

    // Send chat message
    async sendMessage(message: ChatMessage): Promise<ChatResponse> {
        const response = await api.post<ChatResponse>('/api/chat', message);
        return response.data;
    },

    // Get list of agents
    async getAgents(): Promise<{ agents: AgentInfo[] }> {
        const response = await api.get('/api/agents');
        return response.data;
    },
};

export default apiService;

