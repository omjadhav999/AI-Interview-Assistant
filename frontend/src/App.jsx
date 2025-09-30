import React, { useEffect } from 'react';
import { App as AntdApp, Tabs } from 'antd';
import { UserCircle, LayoutDashboard } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { checkForResume } from './store/interviewSlice';
import IntervieweeTab from './components/IntervieweeTab';
import Dashboard from './components/Dashboard';
import WelcomeBackModal from './components/WelcomeBackModal';
import './App.css';

const AppContent = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(checkForResume());
  }, [dispatch]);

  const items = [
    {
      key: 'interviewee',
      label: (
        <span>
          <UserCircle size={16} style={{ marginRight: 8, verticalAlign: 'middle' }} />
          Interviewee
        </span>
      ),
      children: <IntervieweeTab />
    },
    {
      key: 'interviewer',
      label: (
        <span>
          <LayoutDashboard size={16} style={{ marginRight: 8, verticalAlign: 'middle' }} />
          Interviewer Dashboard
        </span>
      ),
      children: <Dashboard />
    }
  ];

  return (
    <div className="app-container">
      <WelcomeBackModal />
      <Tabs 
        defaultActiveKey="interviewee" 
        items={items}
        size="large"
        style={{ height: '100vh' }}
      />
    </div>
  );
};

const App = () => {
  return (
    <AntdApp>
      <AppContent />
    </AntdApp>
  );
};

export default App;