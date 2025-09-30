import React, { useState } from 'react';
import { Table, Card, Input, Button, Modal, Tag, Space, Descriptions } from 'antd';
import { Search, Eye, Trophy } from 'lucide-react';
import { useSelector } from 'react-redux';

const Dashboard = () => {
  const candidates = useSelector(state => state.interview.candidates);
  const [searchText, setSearchText] = useState('');
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  const filteredCandidates = candidates.filter(candidate =>
    candidate.name?.toLowerCase().includes(searchText.toLowerCase()) ||
    candidate.email?.toLowerCase().includes(searchText.toLowerCase())
  );

  const columns = [
    {
      title: 'Rank',
      key: 'rank',
      width: 80,
      render: (_, __, index) => (
        <Space>
          {index === 0 && <Trophy size={16} color="#FFD700" />}
          {index + 1}
        </Space>
      )
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      sorter: (a, b) => a.name?.localeCompare(b.name || '') || 0
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email'
    },
    {
      title: 'Phone',
      dataIndex: 'phone',
      key: 'phone'
    },
    {
      title: 'Score',
      dataIndex: 'score',
      key: 'score',
      sorter: (a, b) => (a.score || 0) - (b.score || 0),
      defaultSortOrder: 'descend',
      render: (score) => (
        <Tag color={score >= 70 ? 'green' : score >= 50 ? 'orange' : 'red'}>
          {score || 0}/120
        </Tag>
      )
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={status === 'completed' ? 'green' : 'blue'}>
          {status === 'completed' ? 'Completed' : 'In Progress'}
        </Tag>
      )
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Button
          type="link"
          icon={<Eye size={16} />}
          onClick={() => {
            setSelectedCandidate(record);
            setModalVisible(true);
          }}
        >
          View Details
        </Button>
      )
    }
  ];

  const sortedCandidates = [...filteredCandidates].sort((a, b) =>
    (b.score || 0) - (a.score || 0)
  );

  return (
    <div style={{ padding: 20 }}>
      <Card>
        <div style={{ marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0 }}>Interview Dashboard</h2>
          <Input
            placeholder="Search by name or email..."
            prefix={<Search size={16} />}
            style={{ width: 300 }}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            allowClear
          />
        </div>

        <Table
          columns={columns}
          dataSource={sortedCandidates}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `Total ${total} candidates`
          }}
        />
      </Card>

      <Modal
        title="Candidate Details"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={800}
      >
        {selectedCandidate && (
          <div>
            <Descriptions bordered column={2} style={{ marginBottom: 20 }}>
              <Descriptions.Item label="Name">{selectedCandidate.name}</Descriptions.Item>
              <Descriptions.Item label="Email">{selectedCandidate.email}</Descriptions.Item>
              <Descriptions.Item label="Phone">{selectedCandidate.phone}</Descriptions.Item>
              <Descriptions.Item label="Score">
                <Tag color={selectedCandidate.score >= 70 ? 'green' : selectedCandidate.score >= 50 ? 'orange' : 'red'}>
                  {selectedCandidate.score || 0}/120
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Summary" span={2}>
                {selectedCandidate.summary || 'No summary available'}
              </Descriptions.Item>
            </Descriptions>

            <h3>Interview Questions & Answers</h3>
            {selectedCandidate.questions?.map((question, index) => (
              <Card
                key={question.id || `${index}-${question.text.slice(0,10)}`}
                style={{ marginBottom: 10 }}
                size="small"
                // ✅ Updated bodyStyle to styles.body
                styles={{ body: { padding: 12 } }}
              >
                <p><strong>Q{index + 1} ({question.difficulty}):</strong> {question.text}</p>
                <p><strong>Answer:</strong> {selectedCandidate.answers[index]?.text || 'No answer'}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span><strong>Score:</strong> {selectedCandidate.answers[index]?.score || 0}/{question.points}</span>
                  <span style={{ fontSize: 12, color: '#666' }}>
                    {selectedCandidate.answers[index]?.feedback}
                  </span>
                </div>
              </Card>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Dashboard;
