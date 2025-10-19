import { useState, useEffect } from 'react';
import FlowList from './components/FlowList';
import NewFlowBuilder from './components/NewFlowBuilder';
import Settings from './components/Settings';
import Auth from './components/Auth';
import { supabase } from './lib/supabase';

type View = 'list' | 'builder' | 'settings';

function App() {
  const [currentView, setCurrentView] = useState<View>('list');
  const [selectedFlowId, setSelectedFlowId] = useState<string | undefined>();
  const [showSettings, setShowSettings] = useState(false);
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleCreateNew = () => {
    setSelectedFlowId(undefined);
    setCurrentView('builder');
  };

  const handleEditFlow = (flowId: string) => {
    setSelectedFlowId(flowId);
    setCurrentView('builder');
  };

  const handleBackToList = () => {
    setCurrentView('list');
    setSelectedFlowId(undefined);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  if (!session) {
    return <Auth onAuthSuccess={() => setLoading(false)} />;
  }

  if (currentView === 'builder') {
    return (
      <NewFlowBuilder
        flowId={selectedFlowId}
        onBack={handleBackToList}
      />
    );
  }

  return (
    <>
      <FlowList
        onCreateNew={handleCreateNew}
        onEditFlow={handleEditFlow}
        onOpenSettings={() => setShowSettings(true)}
      />
      {showSettings && (
        <Settings onClose={() => setShowSettings(false)} />
      )}
    </>
  );
}

export default App;
