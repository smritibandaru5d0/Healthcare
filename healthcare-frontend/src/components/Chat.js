import React, { useState, useEffect, useRef } from 'react';
import { Card, Input, Button, Typography, List, Avatar, Spin, message, Empty } from 'antd';
import { SendOutlined, MessageOutlined, RobotOutlined, UserOutlined } from '@ant-design/icons';
import { chatService } from '../services/apiService';

const { Title, Text } = Typography;
const { TextArea } = Input;

const Chat = () => {
  const [sessions, setSessions] = useState([]);
  const [currentSession, setCurrentSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionsLoading, setSessionsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchSessions();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchSessions = async () => {
    setSessionsLoading(true);
    try {
      const data = await chatService.getSessions();
      setSessions(data);
      if (data.length > 0) {
        // Load the most recent session
        await loadSession(data[0].session_id);
      }
    } catch (error) {
      message.error('Failed to fetch chat sessions');
    } finally {
      setSessionsLoading(false);
    }
  };

  const loadSession = async (sessionId) => {
    try {
      const sessionData = await chatService.getMessages(sessionId);
      setCurrentSession(sessionId);
      setMessages(sessionData);
    } catch (error) {
      message.error('Failed to load chat messages');
    }
  };

  const createNewSession = async () => {
    try {
      const sessionData = await chatService.createSession();
      setSessions([sessionData, ...sessions]);
      setCurrentSession(sessionData.session_id);
      setMessages([]);
      message.success('New chat session created');
    } catch (error) {
      message.error('Failed to create new session');
    }
  };

  const sendMessage = async () => {
    if (!inputMessage.trim()) return;

    if (!currentSession) {
      await createNewSession();
      return;
    }

    const userMessage = inputMessage.trim();
    setInputMessage('');
    setLoading(true);

    // Add user message to UI immediately
    setMessages(prev => [...prev, {
      id: Date.now(),
      type: 'user',
      content: userMessage,
      created_at: new Date().toISOString()
    }]);

    try {
      const response = await chatService.sendMessage(currentSession, userMessage);
      
      // Add AI response to messages
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        type: 'ai',
        content: response.ai_response,
        created_at: new Date().toISOString()
      }]);
    } catch (error) {
      message.error('Failed to send message');
      // Remove the user message if sending failed
      setMessages(prev => prev.slice(0, -1));
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div style={{ height: 'calc(100vh - 200px)' }}>
      <Title level={2}>AI Health Assistant</Title>
      <Text type="secondary">Ask questions about your medical reports and health concerns</Text>

      <div style={{ display: 'flex', gap: 16, height: 'calc(100% - 80px)', marginTop: 16 }}>
        {/* Sessions Sidebar */}
        <Card
          title="Chat Sessions"
          style={{ width: 300 }}
          extra={
            <Button
              type="primary"
              size="small"
              onClick={createNewSession}
              disabled={sessionsLoading}
            >
              New Chat
            </Button>
          }
        >
          <Spin spinning={sessionsLoading}>
            <List
              size="small"
              dataSource={sessions}
              renderItem={(session) => (
                <List.Item
                  style={{
                    cursor: 'pointer',
                    background: currentSession === session.session_id ? '#e6f7ff' : 'transparent',
                    borderRadius: 4,
                    padding: '8px 12px'
                  }}
                  onClick={() => loadSession(session.session_id)}
                >
                  <List.Item.Meta
                    avatar={<MessageOutlined style={{ color: '#1890ff' }} />}
                    title={
                      <Text style={{ fontSize: '12px' }}>
                        Session {session.session_id.slice(0, 8)}...
                      </Text>
                    }
                    description={
                      <Text type="secondary" style={{ fontSize: '11px' }}>
                        {new Date(session.created_at).toLocaleDateString()}
                        {session.is_active && (
                          <span style={{ color: '#52c41a', marginLeft: 4 }}>•</span>
                        )}
                      </Text>
                    }
                  />
                </List.Item>
              )}
              locale={{
                emptyText: (
                  <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description="No chat sessions"
                  >
                    <Button type="primary" size="small" onClick={createNewSession}>
                      Start Your First Chat
                    </Button>
                  </Empty>
                )
              }}
            />
          </Spin>
        </Card>

        {/* Chat Area */}
        <Card style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <div
            className="chat-container"
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '16px',
              background: '#fafafa',
              borderRadius: '6px',
              marginBottom: 16
            }}
          >
            {messages.length === 0 ? (
              <Empty
                description="Start a conversation about your health"
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              />
            ) : (
              messages.map((message) => (
                <div
                  key={message.id}
                  className={`chat-message ${message.type}`}
                  style={{
                    marginBottom: 16,
                    display: 'flex',
                    justifyContent: message.type === 'user' ? 'flex-end' : 'flex-start'
                  }}
                >
                  <div
                    style={{
                      maxWidth: '70%',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 8
                    }}
                  >
                    {message.type === 'ai' && (
                      <Avatar
                        icon={<RobotOutlined />}
                        style={{ backgroundColor: '#1890ff' }}
                      />
                    )}
                    <div
                      style={{
                        background: message.type === 'user' ? '#1890ff' : '#fff',
                        color: message.type === 'user' ? '#fff' : '#333',
                        padding: '12px 16px',
                        borderRadius: '12px',
                        boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                        wordBreak: 'break-word'
                      }}
                    >
                      <Text style={{ color: 'inherit' }}>
                        {message.content}
                      </Text>
                      <div style={{ 
                        fontSize: '10px', 
                        opacity: 0.7, 
                        marginTop: 4 
                      }}>
                        {new Date(message.created_at).toLocaleTimeString()}
                      </div>
                    </div>
                    {message.type === 'user' && (
                      <Avatar
                        icon={<UserOutlined />}
                        style={{ backgroundColor: '#52c41a' }}
                      />
                    )}
                  </div>
                </div>
              ))
            )}
            {loading && (
              <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Avatar
                    icon={<RobotOutlined />}
                    style={{ backgroundColor: '#1890ff' }}
                  />
                  <div
                    style={{
                      background: '#fff',
                      padding: '12px 16px',
                      borderRadius: '12px',
                      boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
                    }}
                  >
                    <Spin size="small" />
                    <Text type="secondary" style={{ marginLeft: 8 }}>
                      AI is thinking...
                    </Text>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <div style={{ display: 'flex', gap: 8 }}>
            <TextArea
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask about your medical reports or health concerns..."
              autoSize={{ minRows: 1, maxRows: 4 }}
              disabled={loading}
            />
            <Button
              type="primary"
              icon={<SendOutlined />}
              onClick={sendMessage}
              loading={loading}
              disabled={!inputMessage.trim()}
            >
              Send
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Chat;
