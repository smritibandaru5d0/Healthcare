import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout, Menu, Avatar, Dropdown, Button, message } from 'antd';
import {
  UserOutlined,
  FileTextOutlined,
  MessageOutlined,
  LogoutOutlined,
  DashboardOutlined,
  UploadOutlined
} from '@ant-design/icons';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import Reports from './components/Reports';
import UploadReport from './components/UploadReport';
import Chat from './components/Chat';
import { authService } from './services/authService';

const { Header, Sider, Content } = Layout;

function App() {
  const [user, setUser] = useState(null);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
    }
  }, []);

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    message.success('Logged out successfully');
  };

  const userMenu = (
    <Menu>
      <Menu.Item key="profile" icon={<UserOutlined />}>
        Profile
      </Menu.Item>
      <Menu.Divider />
      <Menu.Item key="logout" icon={<LogoutOutlined />} onClick={handleLogout}>
        Logout
      </Menu.Item>
    </Menu>
  );

  if (!user) {
    return (
      <Layout className="auth-container">
        <Routes>
          <Route path="/login" element={<Login setUser={setUser} />} />
          <Route path="/register" element={<Register setUser={setUser} />} />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </Layout>
    );
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider collapsible collapsed={collapsed} onCollapse={setCollapsed}>
        <div className="logo">
          {collapsed ? 'HC' : 'HealthCare'}
        </div>
        <Menu theme="dark" defaultSelectedKeys={['dashboard']} mode="inline">
          <Menu.Item key="dashboard" icon={<DashboardOutlined />}>
            <a href="/dashboard">Dashboard</a>
          </Menu.Item>
          <Menu.Item key="reports" icon={<FileTextOutlined />}>
            <a href="/reports">Medical Reports</a>
          </Menu.Item>
          <Menu.Item key="upload" icon={<UploadOutlined />}>
            <a href="/upload">Upload Report</a>
          </Menu.Item>
          <Menu.Item key="chat" icon={<MessageOutlined />}>
            <a href="/chat">AI Assistant</a>
          </Menu.Item>
        </Menu>
      </Sider>
      <Layout>
        <Header style={{ padding: '0 16px', background: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, color: '#1890ff' }}>Healthcare Portal</h2>
          <Dropdown overlay={userMenu} placement="bottomRight">
            <Button type="text" icon={<Avatar icon={<UserOutlined />} />}>
              {user.first_name} {user.last_name}
            </Button>
          </Dropdown>
        </Header>
        <Content style={{ margin: '24px 16px', padding: 24, background: '#fff' }}>
          <Routes>
            <Route path="/dashboard" element={<Dashboard user={user} />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/upload" element={<UploadReport />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/" element={<Navigate to="/dashboard" />} />
          </Routes>
        </Content>
      </Layout>
    </Layout>
  );
}

export default App;
