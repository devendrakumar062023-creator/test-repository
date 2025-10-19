import { useState, useEffect, useRef } from 'react';
import { Plus, Play, Pause, Trash2, Copy, Settings as SettingsIcon, Download, Upload } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Flow {
  id: string;
  name: string;
  description: string;
  status: 'draft' | 'active';
  trigger_keywords: string[];
  created_at: string;
  updated_at: string;
}

interface FlowListProps {
  onCreateNew: () => void;
  onEditFlow: (flowId: string) => void;
  onOpenSettings: () => void;
}

export default function FlowList({ onCreateNew, onEditFlow, onOpenSettings }: FlowListProps) {
  const [flows, setFlows] = useState<Flow[]>([]);
  const [loading, setLoading] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadFlows();
  }, []);

  const loadFlows = async () => {
    try {
      const { data, error } = await supabase
        .from('flows')
        .select('*')
        .order('updated_at', { ascending: false });

      if (error) throw error;
      setFlows(data || []);
    } catch (error) {
      console.error('Error loading flows:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleFlowStatus = async (flowId: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === 'active' ? 'draft' : 'active';
      const { error } = await supabase
        .from('flows')
        .update({ status: newStatus })
        .eq('id', flowId);

      if (error) throw error;
      loadFlows();
    } catch (error) {
      console.error('Error toggling flow status:', error);
      alert('Failed to update flow status');
    }
  };

  const duplicateFlow = async (flow: Flow) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        alert('Please log in to duplicate flows');
        return;
      }

      const { data: flowData, error: fetchError } = await supabase
        .from('flows')
        .select('*')
        .eq('id', flow.id)
        .single();

      if (fetchError) {
        console.error('Fetch error:', fetchError);
        throw new Error(`Failed to fetch flow: ${fetchError.message}`);
      }

      const newFlow = {
        user_id: user.id,
        name: `${flow.name} (Copy)`,
        description: flow.description || '',
        status: 'draft',
        trigger_keywords: flow.trigger_keywords || [],
        config: flowData.config || {},
        category: flowData.category || 'Custom'
      };

      const { data: insertedFlow, error: insertError } = await supabase
        .from('flows')
        .insert(newFlow)
        .select()
        .single();

      if (insertError) {
        console.error('Insert error:', insertError);
        throw new Error(`Failed to create duplicate: ${insertError.message}`);
      }

      alert(`Flow duplicated successfully! Created: ${insertedFlow.name}`);
      loadFlows();
    } catch (error: any) {
      console.error('Error duplicating flow:', error);
      alert(error.message || 'Failed to duplicate flow');
    }
  };

  const deleteFlow = async (flowId: string) => {
    if (!confirm('Are you sure you want to delete this flow? This action cannot be undone.')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('flows')
        .delete()
        .eq('id', flowId);

      if (error) throw error;
      loadFlows();
    } catch (error) {
      console.error('Error deleting flow:', error);
      alert('Failed to delete flow');
    }
  };

  const exportFlow = async (flowId: string) => {
    try {
      const { data, error } = await supabase
        .from('flows')
        .select('*')
        .eq('id', flowId)
        .single();

      if (error) throw error;

      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${data.name.replace(/\s+/g, '_')}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting flow:', error);
      alert('Failed to export flow');
    }
  };

  const importFlow = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.json')) {
      alert('Invalid file type. Please select a JSON file');
      event.target.value = '';
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      alert('File too large. Maximum size is 10MB');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();

    reader.onerror = () => {
      alert('Failed to read file. Please try again.');
      event.target.value = '';
    };

    reader.onload = async (e) => {
      try {
        const content = e.target?.result as string;
        if (!content || content.trim() === '') {
          throw new Error('File is empty');
        }

        const flowData = JSON.parse(content);

        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          alert('Please log in to import flows');
          return;
        }

        // Remove the id field and add user_id
        const { id, created_at, updated_at, ...flowToImport } = flowData;

        const timestamp = new Date().toISOString().split('T')[0];
        const newFlowName = `${flowData.name || 'Imported Flow'}_${timestamp}`;

        const newFlow = {
          ...flowToImport,
          user_id: user.id,
          name: newFlowName,
          status: 'draft',
          trigger_keywords: flowData.trigger_keywords || [],
          config: flowData.config || {}
        };

        const { data: insertedFlow, error: insertError } = await supabase
          .from('flows')
          .insert(newFlow)
          .select()
          .single();

        if (insertError) {
          console.error('Insert error:', insertError);
          throw new Error(`Failed to import flow: ${insertError.message}`);
        }

        alert(`Flow imported successfully!\n\nName: ${insertedFlow.name}\nStatus: Draft`);
        loadFlows();
      } catch (error: any) {
        console.error('Import error:', error);
        const errorMessage = error instanceof SyntaxError
          ? 'Invalid JSON format. Please check the file.'
          : `Import failed: ${error.message}`;
        alert(errorMessage);
      } finally {
        event.target.value = '';
      }
    };

    reader.readAsText(file);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading flows...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">WhatsApp Flow Builder</h1>
            <p className="text-gray-600 mt-1">Create and manage your automation flows</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onOpenSettings}
              className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors flex items-center gap-2"
            >
              <SettingsIcon className="w-5 h-5" />
              Settings
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={importFlow}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 text-gray-700 border border-gray-300 hover:bg-gray-50 rounded-lg transition-colors flex items-center gap-2"
              title="Import Flow from JSON"
            >
              <Upload className="w-5 h-5" />
              Import JSON
            </button>
            <button
              onClick={onCreateNew}
              className="px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors font-medium flex items-center gap-2 shadow-lg shadow-orange-500/20"
            >
              <Plus className="w-5 h-5" />
              Create New Flow
            </button>
          </div>
        </div>

        {flows.length === 0 ? (
          <div className="bg-white rounded-2xl border-2 border-dashed border-gray-300 p-12 text-center">
            <div className="w-16 h-16 bg-orange-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Plus className="w-8 h-8 text-orange-500" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No flows yet</h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              Get started by creating your first WhatsApp automation flow
            </p>
            <button
              onClick={onCreateNew}
              className="px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors font-medium inline-flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Create Your First Flow
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {flows.map((flow) => (
              <div
                key={flow.id}
                className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">{flow.name}</h3>
                    <p className="text-sm text-gray-600 line-clamp-2">{flow.description || 'No description'}</p>
                  </div>
                  <div className="flex items-center gap-1 ml-3">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        flow.status === 'active'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {flow.status === 'active' ? 'Active' : 'Draft'}
                    </span>
                  </div>
                </div>

                {flow.trigger_keywords && flow.trigger_keywords.length > 0 && (
                  <div className="mb-4">
                    <p className="text-xs text-gray-500 mb-2">Triggers:</p>
                    <div className="flex flex-wrap gap-1">
                      {flow.trigger_keywords.slice(0, 3).map((keyword, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-orange-50 text-orange-700 rounded text-xs"
                        >
                          {keyword}
                        </span>
                      ))}
                      {flow.trigger_keywords.length > 3 && (
                        <span className="px-2 py-1 bg-gray-50 text-gray-600 rounded text-xs">
                          +{flow.trigger_keywords.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-100">
                  <button
                    onClick={() => onEditFlow(flow.id)}
                    className="flex-1 px-3 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors text-sm font-medium"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => toggleFlowStatus(flow.id, flow.status)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    title={flow.status === 'active' ? 'Pause flow' : 'Activate flow'}
                  >
                    {flow.status === 'active' ? (
                      <Pause className="w-4 h-4 text-gray-600" />
                    ) : (
                      <Play className="w-4 h-4 text-gray-600" />
                    )}
                  </button>
                  <button
                    onClick={() => duplicateFlow(flow)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    title="Duplicate flow"
                  >
                    <Copy className="w-4 h-4 text-gray-600" />
                  </button>
                  <button
                    onClick={() => exportFlow(flow.id)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    title="Export flow"
                  >
                    <Download className="w-4 h-4 text-gray-600" />
                  </button>
                  <button
                    onClick={() => deleteFlow(flow.id)}
                    className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete flow"
                  >
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </button>
                </div>

                <div className="mt-3 text-xs text-gray-500">
                  Updated {new Date(flow.updated_at).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
