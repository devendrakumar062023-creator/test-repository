import { useState, useEffect } from 'react';
import { NodeDefinition, NODE_TYPES } from '../types/flow';
import { X } from 'lucide-react';
import SendButtonConfig from './SendButtonConfig';

interface NodeConfigProps {
  node: NodeDefinition;
  allNodes?: NodeDefinition[];
  onUpdate: (node: NodeDefinition) => void;
  onClose: () => void;
}

export default function NodeConfig({ node, allNodes = [], onUpdate, onClose }: NodeConfigProps) {
  const [config, setConfig] = useState(node.data.config);
  const nodeType = NODE_TYPES.find(n => n.type === node.type);

  if (node.type === 'send_button') {
    return (
      <div className="w-96 bg-white border-l border-gray-200 overflow-y-auto flex flex-col">
        <div className="p-4 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white z-10">
          <div>
            <h3 className="font-semibold text-gray-900">Send Button</h3>
            <p className="text-xs text-gray-500 mt-0.5">{node.id}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <SendButtonConfig
          node={node}
          allNodes={allNodes}
          onUpdate={onUpdate}
        />
      </div>
    );
  }

  useEffect(() => {
    setConfig(node.data.config);
  }, [node]);

  const handleConfigChange = (fieldName: string, value: any) => {
    const newConfig = { ...config, [fieldName]: value };
    setConfig(newConfig);
  };

  const handleSave = () => {
    onUpdate({
      ...node,
      data: {
        ...node.data,
        config
      }
    });
  };

  const renderField = (field: any) => {
    const value = config[field.name] ?? field.defaultValue ?? '';

    switch (field.type) {
      case 'text':
        return (
          <input
            type="text"
            value={value}
            onChange={(e) => handleConfigChange(field.name, e.target.value)}
            placeholder={field.placeholder}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        );

      case 'textarea':
        return (
          <textarea
            value={value}
            onChange={(e) => handleConfigChange(field.name, e.target.value)}
            placeholder={field.placeholder}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
          />
        );

      case 'number':
        return (
          <input
            type="number"
            value={value}
            onChange={(e) => handleConfigChange(field.name, Number(e.target.value))}
            placeholder={field.placeholder}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        );

      case 'select':
        return (
          <select
            value={value}
            onChange={(e) => handleConfigChange(field.name, e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Select...</option>
            {field.options?.map((option: any) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        );

      case 'boolean':
        return (
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={value}
              onChange={(e) => handleConfigChange(field.name, e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">Enable</span>
          </label>
        );

      case 'json':
        return (
          <div>
            <textarea
              value={typeof value === 'string' ? value : JSON.stringify(value, null, 2)}
              onChange={(e) => {
                try {
                  const parsed = JSON.parse(e.target.value);
                  handleConfigChange(field.name, parsed);
                } catch {
                  handleConfigChange(field.name, e.target.value);
                }
              }}
              placeholder={field.placeholder}
              rows={6}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm resize-none"
            />
            <p className="text-xs text-gray-500 mt-1">Enter valid JSON</p>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="w-96 bg-white border-l border-gray-200 overflow-y-auto flex flex-col">
      <div className="p-4 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white z-10">
        <div>
          <h3 className="font-semibold text-gray-900">{nodeType?.label}</h3>
          <p className="text-xs text-gray-500 mt-0.5">{node.id}</p>
        </div>
        <button
          onClick={onClose}
          className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 p-4 space-y-4">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <p className="text-sm text-blue-900">{nodeType?.description}</p>
        </div>

        {nodeType?.configFields.map((field) => (
          <div key={field.name}>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </label>
            {renderField(field)}
          </div>
        ))}

        <div className="pt-4 border-t border-gray-200">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Variable Syntax</h4>
          <div className="bg-gray-50 rounded-lg p-3 space-y-2 text-xs">
            <div className="flex items-start gap-2">
              <code className="bg-white px-2 py-0.5 rounded border border-gray-200 font-mono">
                {'{{variable}}'}
              </code>
              <span className="text-gray-600">Insert variable value</span>
            </div>
            <div className="flex items-start gap-2">
              <code className="bg-white px-2 py-0.5 rounded border border-gray-200 font-mono">
                {'{{user.name}}'}
              </code>
              <span className="text-gray-600">Nested object access</span>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 border-t border-gray-200 bg-gray-50 sticky bottom-0">
        <button
          onClick={handleSave}
          className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
        >
          Save Changes
        </button>
      </div>
    </div>
  );
}
