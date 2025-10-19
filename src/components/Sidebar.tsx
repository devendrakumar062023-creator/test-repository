import { MessageSquare, MousePointerClick, List, Image, HelpCircle, Bot, Zap, GitBranch, FileText, Clock, ExternalLink, ShoppingBag, Database, StopCircle, Webhook, Table } from 'lucide-react';

interface SidebarProps {
  onAddNode: (type: string) => void;
}

export default function Sidebar({ onAddNode }: SidebarProps) {
  const triggers = [
    { id: 'on_message', label: 'On Message', icon: MessageSquare, description: 'Triggered when a new message is created' },
    { id: 'catch_webhook', label: 'Catch Raw Webhook', icon: Webhook, description: 'Receive webhook data' }
  ];

  const actions = [
    { id: 'send_message', label: 'Send Message', icon: MousePointerClick, description: 'Send a message to a user' },
    { id: 'ask_question', label: 'Ask Question', icon: HelpCircle, description: 'Ask a question and wait for response' },
    { id: 'wait_for_reply', label: 'Wait for Reply', icon: HelpCircle, description: 'Wait for a reply' },
    { id: 'ai_agent', label: 'AI Agent', icon: Bot, description: 'AI agent interaction' },
    { id: 'http', label: 'HTTP', icon: Zap, description: 'HTTP request' },
    { id: 'delay', label: 'Delay', icon: Clock, description: 'Add a delay' },
    { id: 'condition', label: 'Condition', icon: GitBranch, description: 'Check a condition' },
    { id: 'send_template', label: 'Send Template Message', icon: FileText, description: 'Send a template message' },
    { id: 'send_button', label: 'Send Button Message', icon: MousePointerClick, description: 'Send a button message' },
    { id: 'send_list', label: 'Send List Message', icon: List, description: 'Send a list message' },
    { id: 'send_media', label: 'Send Media Message', icon: Image, description: 'Send a media message' },
    { id: 'send_cta', label: 'Send CTA Message', icon: ExternalLink, description: 'Send call-to-action message' },
    { id: 'send_product', label: 'Send Product Message', icon: ShoppingBag, description: 'Send product catalog message' },
    { id: 'google_sheets', label: 'Google Sheets', icon: Table, description: 'Update Google Sheets' },
    { id: 'update_columns', label: 'Update Columns', icon: Database, description: 'Update database columns' },
    { id: 'stop_chatbot', label: 'Stop Chatbot', icon: StopCircle, description: 'Stop the conversation' }
  ];

  return (
    <div className="w-56 bg-white border-r border-gray-200 flex flex-col">
      <div className="p-4 border-b border-gray-100">
        <input
          type="text"
          placeholder="Search components..."
          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
        />
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <Zap className="w-4 h-4 text-orange-500" />
            <h3 className="text-sm font-semibold text-gray-900">Triggers</h3>
            <span className="px-1.5 py-0.5 text-xs bg-gray-100 text-gray-600 rounded">2</span>
          </div>

          <div className="space-y-1">
            {triggers.map((trigger) => {
              const Icon = trigger.icon;
              return (
                <button
                  key={trigger.id}
                  onClick={() => onAddNode(trigger.id)}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-left hover:bg-orange-50 rounded-lg transition-colors group"
                >
                  <Icon className="w-4 h-4 text-gray-500 group-hover:text-orange-600" />
                  <span className="text-gray-700 group-hover:text-gray-900">{trigger.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <Zap className="w-4 h-4 text-purple-500" />
            <h3 className="text-sm font-semibold text-gray-900">Actions</h3>
            <span className="px-1.5 py-0.5 text-xs bg-gray-100 text-gray-600 rounded">16</span>
          </div>

          <div className="space-y-1">
            {actions.map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.id}
                  onClick={() => onAddNode(action.id)}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-left hover:bg-purple-50 rounded-lg transition-colors group"
                >
                  <Icon className="w-4 h-4 text-gray-500 group-hover:text-purple-600" />
                  <span className="text-gray-700 group-hover:text-gray-900">{action.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
