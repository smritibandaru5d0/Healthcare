import React, { useState } from 'react';
import { Form, Input, Button, Card, Typography, Upload, Select, message, Progress } from 'antd';
import { InboxOutlined, FileTextOutlined } from '@ant-design/icons';
import { reportService } from '../services/apiService';

const { Title, Text } = Typography;
const { Option } = Select;
const { Dragger } = Upload;

const UploadReport = () => {
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [extractedInfo, setExtractedInfo] = useState(null);

  const onFinish = async (values) => {
    if (!uploadedFile) {
      message.error('Please select a file to upload');
      return;
    }

    setLoading(true);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append('file', uploadedFile);
    formData.append('title', values.title);
    formData.append('report_type', values.report_type);

    try {
      const response = await reportService.uploadReport(formData);
      message.success('Report uploaded successfully!');
      setExtractedInfo(response);
      setUploadProgress(100);
    } catch (error) {
      message.error(error.error || 'Failed to upload report');
    } finally {
      setLoading(false);
    }
  };

  const uploadProps = {
    name: 'file',
    multiple: false,
    accept: '.pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.tiff',
    beforeUpload: (file) => {
      const isValidSize = file.size / 1024 / 1024 < 10; // 10MB limit
      if (!isValidSize) {
        message.error('File size must be less than 10MB!');
        return false;
      }
      setUploadedFile(file);
      return false; // Prevent automatic upload
    },
    onRemove: () => {
      setUploadedFile(null);
      setExtractedInfo(null);
      setUploadProgress(0);
    },
    fileList: uploadedFile ? [uploadedFile] : [],
  };

  const resetForm = () => {
    setUploadedFile(null);
    setExtractedInfo(null);
    setUploadProgress(0);
  };

  return (
    <div>
      <Title level={2}>Upload Medical Report</Title>
      <Text type="secondary">Upload your medical reports and documents for AI analysis</Text>

      <Card style={{ marginTop: 24 }}>
        <Form
          name="upload-report"
          onFinish={onFinish}
          layout="vertical"
          size="large"
        >
          <Form.Item
            name="title"
            label="Report Title"
            rules={[{ required: true, message: 'Please enter a title for the report!' }]}
          >
            <Input
              placeholder="e.g., Blood Test Results - January 2024"
              prefix={<FileTextOutlined />}
            />
          </Form.Item>

          <Form.Item
            name="report_type"
            label="Report Type"
            rules={[{ required: true, message: 'Please select a report type!' }]}
          >
            <Select placeholder="Select the type of report">
              <Option value="discharge_summary">Discharge Summary</Option>
              <Option value="lab_report">Lab Report</Option>
              <Option value="imaging">Imaging Report</Option>
              <Option value="prescription">Prescription</Option>
              <Option value="other">Other</Option>
            </Select>
          </Form.Item>

          <Form.Item label="Upload File">
            <Dragger {...uploadProps}>
              <p className="ant-upload-drag-icon">
                <InboxOutlined />
              </p>
              <p className="ant-upload-text">
                Click or drag file to this area to upload
              </p>
              <p className="ant-upload-hint">
                Support for PDF, DOC, DOCX, TXT, and image files (JPG, PNG, TIFF).
                Maximum file size: 10MB
              </p>
            </Dragger>
          </Form.Item>

          {uploadProgress > 0 && (
            <Form.Item>
              <Progress percent={uploadProgress} status={uploadProgress === 100 ? 'success' : 'active'} />
            </Form.Item>
          )}

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              disabled={!uploadedFile}
              style={{ marginRight: 8 }}
            >
              Upload Report
            </Button>
            <Button onClick={resetForm} disabled={loading}>
              Reset
            </Button>
          </Form.Item>
        </Form>
      </Card>

      {extractedInfo && (
        <Card
          title="Upload Results"
          style={{ marginTop: 24 }}
          extra={
            <Button type="primary" href="/reports">
              View All Reports
            </Button>
          }
        >
          <div style={{ marginBottom: 16 }}>
            <Text strong>Report: </Text>
            <Text>{extractedInfo.report.title}</Text>
          </div>

          <div style={{ marginBottom: 16 }}>
            <Text strong>Type: </Text>
            <Text>{extractedInfo.report.report_type.replace('_', ' ').title()}</Text>
          </div>

          {extractedInfo.extracted_text && (
            <div style={{ marginBottom: 16 }}>
              <Text strong>Extracted Text Preview: </Text>
              <div
                style={{
                  background: '#f5f5f5',
                  padding: 12,
                  borderRadius: 6,
                  maxHeight: 200,
                  overflowY: 'auto',
                  marginTop: 8,
                  whiteSpace: 'pre-wrap',
                  fontSize: '12px',
                }}
              >
                {extractedInfo.extracted_text.substring(0, 500)}
                {extractedInfo.extracted_text.length > 500 && '...'}
              </div>
            </div>
          )}

          {extractedInfo.medical_info && (
            <div>
              <Text strong>Extracted Medical Information: </Text>
              <div style={{ marginTop: 8 }}>
                {Object.entries(extractedInfo.medical_info).map(([key, value]) => (
                  <div key={key} style={{ marginBottom: 4 }}>
                    <Text strong style={{ textTransform: 'capitalize' }}>
                      {key.replace('_', ' ')}:
                    </Text>{' '}
                    <Text>{value}</Text>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={{ marginTop: 16 }}>
            <Text type="success">
              ✓ Report successfully uploaded and processed. You can now ask questions about this report in the AI chat.
            </Text>
          </div>
        </Card>
      )}
    </div>
  );
};

export default UploadReport;
