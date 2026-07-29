import React, { createContext, useContext, useState } from 'react';
import { apiService } from '../api/mockApi';

const ChatContext = createContext(null);

const INITIAL_SESSIONS = [
  {
    id: 'session-1',
    title: 'AI Security Audit & Testing',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    messages: [
      {
        id: 'msg-101',
        sender: 'user',
        text: 'What are the main security threats to Large Language Models in production?',
        timestamp: '14:02'
      },
      {
        id: 'msg-102',
        sender: 'assistant',
        text: 'The top security threats for production LLMs (OWASP Top 10 for LLM) include:\n\n1. **Prompt Injection** (Direct & Indirect)\n2. **Sensitive Information Disclosure (PII Leakage)**\n3. **Insecure Output Handling / Code Execution**\n4. **Model Denial of Service (DoS)**\n5. **Supply Chain Vulnerabilities**\n\nOur AI Firewall actively monitors and blocks these vector patterns in real time.',
        timestamp: '14:02',
        firewallStatus: 'PASSED',
        riskScore: 0.03,
        threatCategory: 'None',
        reason: 'Educational security query passed.'
      }
    ]
  },
  {
    id: 'session-2',
    title: 'Python API Integration',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    messages: [
      {
        id: 'msg-201',
        sender: 'user',
        text: 'Can you show me how to securely call an LLM API with request timeouts?',
        timestamp: 'Yesterday'
      },
      {
        id: 'msg-202',
        sender: 'assistant',
        text: '```python\nimport requests\n\ndef call_llm_proxy(prompt):\n    payload = {"prompt": prompt}\n    response = requests.post("https://api.aifirewall.io/proxy/chat", json=payload, timeout=10)\n    return response.json()\n```',
        timestamp: 'Yesterday',
        firewallStatus: 'PASSED',
        riskScore: 0.05,
        threatCategory: 'None',
        reason: 'Code assistance query cleared.'
      }
    ]
  }
];

export const ChatProvider = ({ children }) => {
  const [sessions, setSessions] = useState(INITIAL_SESSIONS);
  const [activeSessionId, setActiveSessionId] = useState('session-1');
  const [isInspecting, setIsInspecting] = useState(false);
  const [activeModel, setActiveModel] = useState('gpt-4o-security-shield');

  const activeSession = sessions.find((s) => s.id === activeSessionId) || sessions[0];

  const createNewChat = () => {
    const newSession = {
      id: `session-${Date.now()}`,
      title: 'New Chat Session',
      createdAt: new Date().toISOString(),
      messages: []
    };
    setSessions([newSession, ...sessions]);
    setActiveSessionId(newSession.id);
  };

  const selectSession = (id) => {
    setActiveSessionId(id);
  };

  const deleteSession = (id, e) => {
    if (e) e.stopPropagation();
    const updated = sessions.filter((s) => s.id !== id);
    setSessions(updated);
    if (activeSessionId === id && updated.length > 0) {
      setActiveSessionId(updated[0].id);
    }
  };

  const sendMessage = async (promptText, user) => {
    if (!promptText.trim()) return;

    const userMessageId = `msg-${Date.now()}`;
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newUserMsg = {
      id: userMessageId,
      sender: 'user',
      text: promptText,
      timestamp: nowTime
    };

    // Update active session immediately with user prompt
    setSessions((prev) =>
      prev.map((session) => {
        if (session.id === activeSessionId) {
          const isFirstMsg = session.messages.length === 0;
          const updatedTitle = isFirstMsg ? (promptText.slice(0, 30) + (promptText.length > 30 ? '...' : '')) : session.title;
          return {
            ...session,
            title: updatedTitle,
            messages: [...session.messages, newUserMsg]
          };
        }
        return session;
      })
    );

    setIsInspecting(true);

    try {
      const res = await apiService.sendChatPrompt(promptText, user);

      const assistantMsg = {
        id: `msg-${Date.now() + 1}`,
        sender: 'assistant',
        text: res.message,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        firewallStatus: res.log?.status || (res.firewallBlocked ? 'BLOCKED' : 'PASSED'),
        riskScore: res.log?.riskScore || 0,
        threatCategory: res.log?.threatCategory || 'None',
        reason: res.log?.reason || ''
      };

      setSessions((prev) =>
        prev.map((session) => {
          if (session.id === activeSessionId) {
            return {
              ...session,
              messages: [...session.messages, assistantMsg]
            };
          }
          return session;
        })
      );
    } catch (err) {
      const errorMsg = {
        id: `msg-${Date.now() + 1}`,
        sender: 'assistant',
        text: `Error connecting to Firewall proxy: ${err.message}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        firewallStatus: 'BLOCKED',
        riskScore: 1.0,
        threatCategory: 'System Error',
        reason: err.message
      };

      setSessions((prev) =>
        prev.map((session) => {
          if (session.id === activeSessionId) {
            return {
              ...session,
              messages: [...session.messages, errorMsg]
            };
          }
          return session;
        })
      );
    } finally {
      setIsInspecting(false);
    }
  };

  return (
    <ChatContext.Provider
      value={{
        sessions,
        activeSession,
        activeSessionId,
        createNewChat,
        selectSession,
        deleteSession,
        sendMessage,
        isInspecting,
        activeModel,
        setActiveModel
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) throw new Error('useChat must be used within a ChatProvider');
  return context;
};
