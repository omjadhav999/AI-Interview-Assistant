import React, { useState } from 'react';
import { Upload, Button, Card, App } from 'antd';
import { UploadCloud } from 'lucide-react';
import { uploadResume } from '../services/api';

const ResumeUpload = ({ onUploadSuccess }) => {
  const [uploading, setUploading] = useState(false);
  const { message } = App.useApp();

  const beforeUpload = (file) => {
    const isPDF = file.type === 'application/pdf';
    const isDOCX =
      file.type ===
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

    if (!isPDF && !isDOCX) {
      message.error('You can only upload PDF or DOCX files!');
      return false;
    }

    const isLt10M = file.size / 1024 / 1024 < 10;
    if (!isLt10M) {
      message.error('File must be smaller than 10MB!');
      return false;
    }

    return true;
  };

  const handleUpload = async (file) => {
    if (!beforeUpload(file)) {
      return false;
    }

    setUploading(true);

    try {
      const result = await uploadResume(file);
      message.success('Resume uploaded successfully!');
      onUploadSuccess(result);
    } catch (error) {
      console.error('Upload error:', error);
      message.error('Failed to upload resume. Please try again.');
    } finally {
      setUploading(false);
    }

    return false;
  };

  return (
    <Card
      className="text-center"
      style={{ maxWidth: 500, margin: '50px auto' }}
      // ✅ Updated body style for AntD v5
      styles={{ body: { padding: '40px 20px' } }}
    >
      <div>
        <UploadCloud
          size={64}
          style={{ margin: '0 auto 20px', color: '#1890ff' }}
        />
        <h2 style={{ marginBottom: 10 }}>Upload Your Resume</h2>
        <p style={{ color: '#666', marginBottom: 30 }}>
          Please upload your resume in PDF or DOCX format to begin the
          interview
        </p>

        <Upload beforeUpload={handleUpload} showUploadList={false} accept=".pdf,.docx">
          <Button
            type="primary"
            size="large"
            loading={uploading}
            icon={<UploadCloud size={20} />}
          >
            {uploading ? 'Uploading...' : 'Choose File'}
          </Button>
        </Upload>

        <p style={{ marginTop: 20, fontSize: 12, color: '#999' }}>
          Supported formats: PDF, DOCX (Max size: 10MB)
        </p>
      </div>
    </Card>
  );
};

export default ResumeUpload;
