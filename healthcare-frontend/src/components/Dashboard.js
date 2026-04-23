import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Typography, List, Button, Tag } from 'antd';
import { FileTextOutlined, MessageOutlined, UserOutlined, PlusOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { reportService, chatService } from '../services/apiService';

const { Title, Text } = Typography;

const Dashboard = ({ user }) => {
  const [reports, setReports] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [reportsData, sessionsData] = await Promise.all([
        reportService.getReports(),
        chatService.getSessions(),
      ]);
      setReports(reportsData);
      setSessions(sessionsData);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getReportTypeColor = (type) => {
    const colors = {
      discharge_summary: 'blue',
      lab_report: 'green',
      imaging: 'orange',
      prescription: 'purple',
      other: 'default',
    };
    return colors[type] || 'default';
  };

  return (
    <div>
      <Title level={2}>Welcome back, {user.first_name}!</Title>
      <Text type="secondary">Here's your healthcare dashboard</Text>

      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Total Reports"
              value={reports.length}
              prefix={<FileTextOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Chat Sessions"
              value={sessions.length}
              prefix={<MessageOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Profile Complete"
              value={user.phone ? 100 : 75}
              suffix="%"
              prefix={<UserOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              size="large"
              style={{ width: '100%' }}
              onClick={() => navigate('/upload')}
            >
              Upload Report
            </Button>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} lg={12}>
          <Card
            title="Recent Medical Reports"
            extra={
              <Button type="link" onClick={() => navigate('/reports')}>
                View All
              </Button>
            }
          >
            <List
              dataSource={reports.slice(0, 5)}
              renderItem={(report) => (
                <List.Item>
                  <List.Item.Meta
                    avatar={<FileTextOutlined style={{ color: '#1890ff' }} />}
                    title={report.title}
                    description={
                      <div>
                        <Tag color={getReportTypeColor(report.report_type)}>
                          {report.report_type.replace('_', ' ').title()}
                        </Tag>
                        <Text type="secondary" style={{ marginLeft: 8 }}>
                          {new Date(report.uploaded_at).toLocaleDateString()}
                        </Text>
                      </div>
                    }
                  />
                </List.Item>
              )}
              locale={{ emptyText: 'No reports uploaded yet' }}
            />
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card
            title="Recent Chat Sessions"
            extra={
              <Button type="link" onClick={() => navigate('/chat')}>
                Start New Chat
              </Button>
            }
          >
            <List
              dataSource={sessions.slice(0, 5)}
              renderItem={(session) => (
                <List.Item>
                  <List.Item.Meta
                    avatar={<MessageOutlined style={{ color: '#52c41a' }} />}
                    title={`Session ${session.session_id.slice(0, 8)}...`}
                    description={
                      <Text type="secondary">
                        {new Date(session.created_at).toLocaleDateString()}
                        {session.is_active && (
                          <Tag color="green" style={{ marginLeft: 8 }}>
                            Active
                          </Tag>
                        )}
                      </Text>
                    }
                  />
                </List.Item>
              )}
              locale={{ emptyText: 'No chat sessions yet' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24}>
          <Card title="Quick Actions">
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={8}>
                <Button
                  type="primary"
                  size="large"
                  style={{ width: '100%' }}
                  onClick={() => navigate('/upload')}
                >
                  Upload New Report
                </Button>
              </Col>
              <Col xs={24} sm={8}>
                <Button
                  size="large"
                  style={{ width: '100%' }}
                  onClick={() => navigate('/reports')}
                >
                  View All Reports
                </Button>
              </Col>
              <Col xs={24} sm={8}>
                <Button
                  size="large"
                  style={{ width: '100%' }}
                  onClick={() => navigate('/chat')}
                >
                  Chat with AI Assistant
                </Button>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
