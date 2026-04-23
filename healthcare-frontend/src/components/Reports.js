import React, { useState, useEffect } from 'react';
import { Card, List, Button, Tag, Modal, Typography, message, Empty } from 'antd';
import { FileTextOutlined, DownloadOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import { reportService } from '../services/apiService';

const { Title, Text } = Typography;
const { confirm } = Modal;

const Reports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const data = await reportService.getReports();
      setReports(data);
    } catch (error) {
      message.error('Failed to fetch reports');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (reportId) => {
    confirm({
      title: 'Are you sure you want to delete this report?',
      content: 'This action cannot be undone.',
      okText: 'Yes, delete it',
      okType: 'danger',
      cancelText: 'No, keep it',
      onOk: async () => {
        try {
          await reportService.deleteReport(reportId);
          message.success('Report deleted successfully');
          fetchReports();
        } catch (error) {
          message.error('Failed to delete report');
        }
      },
    });
  };

  const handleViewDetails = (report) => {
    setSelectedReport(report);
    setDetailModalVisible(true);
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

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div>
      <Title level={2}>Medical Reports</Title>
      <Text type="secondary">Manage your medical reports and documents</Text>

      <Card style={{ marginTop: 24 }}>
        <List
          loading={loading}
          dataSource={reports}
          renderItem={(report) => (
            <List.Item
              actions={[
                <Button
                  type="text"
                  icon={<EyeOutlined />}
                  onClick={() => handleViewDetails(report)}
                >
                  View
                </Button>,
                <Button
                  type="text"
                  icon={<DownloadOutlined />}
                  onClick={() => window.open(report.file, '_blank')}
                >
                  Download
                </Button>,
                <Button
                  type="text"
                  danger
                  icon={<DeleteOutlined />}
                  onClick={() => handleDelete(report.id)}
                >
                  Delete
                </Button>,
              ]}
            >
              <List.Item.Meta
                avatar={<FileTextOutlined style={{ color: '#1890ff', fontSize: 24 }} />}
                title={
                  <div>
                    {report.title}
                    <Tag color={getReportTypeColor(report.report_type)} style={{ marginLeft: 8 }}>
                      {report.report_type.replace('_', ' ').title()}
                    </Tag>
                  </div>
                }
                description={
                  <div>
                    <Text type="secondary">
                      Uploaded on {new Date(report.uploaded_at).toLocaleDateString()}
                    </Text>
                    {report.file && (
                      <Text type="secondary" style={{ marginLeft: 16 }}>
                        {formatFileSize(report.file.size || 0)}
                      </Text>
                    )}
                  </div>
                }
              />
            </List.Item>
          )}
          locale={{
            emptyText: (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="No medical reports uploaded yet"
              >
                <Button type="primary" href="/upload">
                  Upload Your First Report
                </Button>
              </Empty>
            )
          }}
        />
      </Card>

      <Modal
        title="Report Details"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>
            Close
          </Button>,
          <Button
            key="download"
            type="primary"
            icon={<DownloadOutlined />}
            onClick={() => selectedReport && window.open(selectedReport.file, '_blank')}
          >
            Download
          </Button>,
        ]}
        width={800}
      >
        {selectedReport && (
          <div>
            <div style={{ marginBottom: 16 }}>
              <Title level={4}>{selectedReport.title}</Title>
              <Tag color={getReportTypeColor(selectedReport.report_type)}>
                {selectedReport.report_type.replace('_', ' ').title()}
              </Tag>
            </div>

            <div style={{ marginBottom: 16 }}>
              <Text strong>Uploaded: </Text>
              <Text>{new Date(selectedReport.uploaded_at).toLocaleString()}</Text>
            </div>

            {selectedReport.summary && (
              <div style={{ marginBottom: 16 }}>
                <Text strong>Summary: </Text>
                <Text>{selectedReport.summary}</Text>
              </div>
            )}

            {selectedReport.extracted_text && (
              <div>
                <Text strong>Extracted Text: </Text>
                <div
                  style={{
                    background: '#f5f5f5',
                    padding: 12,
                    borderRadius: 6,
                    maxHeight: 300,
                    overflowY: 'auto',
                    marginTop: 8,
                    whiteSpace: 'pre-wrap',
                    fontSize: '12px',
                  }}
                >
                  {selectedReport.extracted_text}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Reports;
