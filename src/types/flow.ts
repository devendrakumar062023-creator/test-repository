export interface NodeDefinition {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: {
    label: string;
    config: Record<string, any>;
  };
  next?: string;
}

export interface MediaButton {
  id: string;
  title: string;
  nextNodeId?: string;
}

export interface MediaButtonConfig {
  headerType: 'text' | 'image' | 'video' | 'document' | 'audio';
  headerText?: string;
  headerMediaUrl?: string;
  bodyText: string;
  footerText?: string;
  buttons: MediaButton[];
  buttonBranches: Record<string, string>;
}

export interface Connection {
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
}

export interface NodeTypeConfig {
  type: string;
  label: string;
  icon: string;
  category: 'communication' | 'data' | 'logic';
  description: string;
  defaultConfig: Record<string, any>;
  configFields: ConfigField[];
}

export interface ConfigField {
  name: string;
  label: string;
  type: 'text' | 'textarea' | 'select' | 'number' | 'boolean' | 'json' | 'array';
  required?: boolean;
  placeholder?: string;
  options?: { value: string; label: string }[];
  defaultValue?: any;
}

export const NODE_TYPES: NodeTypeConfig[] = [
  {
    type: 'message',
    label: 'Text Message',
    icon: 'MessageSquare',
    category: 'communication',
    description: 'Send a text message with variable interpolation',
    defaultConfig: {
      content: '',
      variables: [],
      next: ''
    },
    configFields: [
      { name: 'content', label: 'Message Content', type: 'textarea', required: true, placeholder: 'Hello {{name}}! Welcome to our service.' },
      { name: 'next', label: 'Next Node ID', type: 'text', placeholder: 'node_2' }
    ]
  },
  {
    type: 'button_message',
    label: 'Button Message',
    icon: 'Square',
    category: 'communication',
    description: 'Interactive buttons with custom routing',
    defaultConfig: {
      content: '',
      buttons: [],
      next_map: {}
    },
    configFields: [
      { name: 'content', label: 'Message Content', type: 'textarea', required: true },
      { name: 'buttons', label: 'Buttons (JSON Array)', type: 'json', required: true, placeholder: '[{"id": "btn1", "text": "Option 1"}]' }
    ]
  },
  {
    type: 'send_button',
    label: 'Send Button',
    icon: 'Send',
    category: 'communication',
    description: 'Send media with interactive buttons (up to 4) - supports branching flows',
    defaultConfig: {
      headerType: 'text',
      headerText: '',
      headerMediaUrl: '',
      bodyText: '',
      footerText: '',
      buttons: [],
      buttonBranches: {}
    },
    configFields: []
  },
  {
    type: 'list_message',
    label: 'List Menu',
    icon: 'List',
    category: 'communication',
    description: 'Structured menu with sections',
    defaultConfig: {
      content: '',
      button_text: 'View Options',
      sections: [],
      next_map: {}
    },
    configFields: [
      { name: 'content', label: 'Message Content', type: 'textarea', required: true },
      { name: 'button_text', label: 'Button Text', type: 'text', required: true },
      { name: 'sections', label: 'Sections (JSON)', type: 'json', required: true, placeholder: '[{"title": "Services", "rows": [{"id": "s1", "title": "Service 1"}]}]' }
    ]
  },
  {
    type: 'template',
    label: 'Template Message',
    icon: 'FileText',
    category: 'communication',
    description: 'WhatsApp approved message template',
    defaultConfig: {
      template_name: '',
      language: 'en',
      parameters: [],
      next: ''
    },
    configFields: [
      { name: 'template_name', label: 'Template Name', type: 'text', required: true },
      { name: 'language', label: 'Language Code', type: 'text', defaultValue: 'en' },
      { name: 'parameters', label: 'Parameters (JSON Array)', type: 'json', placeholder: '["value1", "value2"]' },
      { name: 'next', label: 'Next Node ID', type: 'text' }
    ]
  },
  {
    type: 'cta_url',
    label: 'CTA Button',
    icon: 'ExternalLink',
    category: 'communication',
    description: 'Click-to-action button with URL',
    defaultConfig: {
      content: '',
      button_text: '',
      url: '',
      next: ''
    },
    configFields: [
      { name: 'content', label: 'Message Content', type: 'textarea', required: true },
      { name: 'button_text', label: 'Button Text', type: 'text', required: true },
      { name: 'url', label: 'URL', type: 'text', required: true, placeholder: 'https://example.com' },
      { name: 'next', label: 'Next Node ID', type: 'text' }
    ]
  },
  {
    type: 'form',
    label: 'Form',
    icon: 'ClipboardList',
    category: 'data',
    description: 'Multi-step form with validation',
    defaultConfig: {
      fields: [],
      save_as: '',
      next: ''
    },
    configFields: [
      { name: 'fields', label: 'Form Fields (JSON)', type: 'json', required: true, placeholder: '[{"name": "email", "label": "Email", "type": "text", "required": true}]' },
      { name: 'save_as', label: 'Save Data As Variable', type: 'text' },
      { name: 'next', label: 'Next Node ID', type: 'text' }
    ]
  },
  {
    type: 'capture_response',
    label: 'Capture Response',
    icon: 'Download',
    category: 'data',
    description: 'Collect user input (text, media, location)',
    defaultConfig: {
      prompt: '',
      response_type: 'text',
      validation: {},
      save_as: '',
      next: ''
    },
    configFields: [
      { name: 'prompt', label: 'Prompt Message', type: 'textarea', required: true },
      { name: 'response_type', label: 'Response Type', type: 'select', required: true, options: [
        { value: 'text', label: 'Text' },
        { value: 'media', label: 'Media' },
        { value: 'location', label: 'Location' },
        { value: 'voice', label: 'Voice' }
      ]},
      { name: 'save_as', label: 'Save Response As', type: 'text', required: true, placeholder: 'user_response' },
      { name: 'next', label: 'Next Node ID', type: 'text' }
    ]
  },
  {
    type: 'webhook',
    label: 'Webhook',
    icon: 'Webhook',
    category: 'data',
    description: 'External system integration',
    defaultConfig: {
      url: '',
      method: 'POST',
      headers: {},
      body: {},
      save_as: '',
      next: ''
    },
    configFields: [
      { name: 'url', label: 'Webhook URL', type: 'text', required: true, placeholder: 'https://api.example.com/webhook' },
      { name: 'method', label: 'HTTP Method', type: 'select', options: [
        { value: 'GET', label: 'GET' },
        { value: 'POST', label: 'POST' },
        { value: 'PUT', label: 'PUT' },
        { value: 'DELETE', label: 'DELETE' }
      ]},
      { name: 'headers', label: 'Headers (JSON)', type: 'json', placeholder: '{"Authorization": "Bearer token"}' },
      { name: 'body', label: 'Body (JSON)', type: 'json', placeholder: '{"data": "{{variable}}"}' },
      { name: 'save_as', label: 'Save Response As', type: 'text' },
      { name: 'next', label: 'Next Node ID', type: 'text' }
    ]
  },
  {
    type: 'conditional',
    label: 'Conditional Branch',
    icon: 'GitBranch',
    category: 'logic',
    description: 'Branch based on conditions',
    defaultConfig: {
      conditions: [],
      default_next: ''
    },
    configFields: [
      { name: 'conditions', label: 'Conditions (JSON)', type: 'json', required: true, placeholder: '[{"variable": "age", "operator": ">=", "value": 18, "next": "adult_path"}]' },
      { name: 'default_next', label: 'Default Next Node', type: 'text' }
    ]
  },
  {
    type: 'api',
    label: 'API Call',
    icon: 'Code',
    category: 'logic',
    description: 'HTTP API integration',
    defaultConfig: {
      url: '',
      method: 'GET',
      headers: {},
      body: {},
      auth_type: 'none',
      save_as: '',
      next: ''
    },
    configFields: [
      { name: 'url', label: 'API URL', type: 'text', required: true },
      { name: 'method', label: 'HTTP Method', type: 'select', options: [
        { value: 'GET', label: 'GET' },
        { value: 'POST', label: 'POST' },
        { value: 'PUT', label: 'PUT' },
        { value: 'PATCH', label: 'PATCH' },
        { value: 'DELETE', label: 'DELETE' }
      ]},
      { name: 'auth_type', label: 'Authentication', type: 'select', options: [
        { value: 'none', label: 'None' },
        { value: 'bearer', label: 'Bearer Token' },
        { value: 'basic', label: 'Basic Auth' },
        { value: 'api_key', label: 'API Key' }
      ]},
      { name: 'save_as', label: 'Save Response As', type: 'text' },
      { name: 'next', label: 'Next Node ID', type: 'text' }
    ]
  },
  {
    type: 'delay',
    label: 'Delay',
    icon: 'Clock',
    category: 'logic',
    description: 'Wait before continuing',
    defaultConfig: {
      duration: 0,
      unit: 'seconds',
      next: ''
    },
    configFields: [
      { name: 'duration', label: 'Duration', type: 'number', required: true, defaultValue: 5 },
      { name: 'unit', label: 'Time Unit', type: 'select', options: [
        { value: 'seconds', label: 'Seconds' },
        { value: 'minutes', label: 'Minutes' },
        { value: 'hours', label: 'Hours' },
        { value: 'days', label: 'Days' }
      ]},
      { name: 'next', label: 'Next Node ID', type: 'text' }
    ]
  },
  {
    type: 'end',
    label: 'End Flow',
    icon: 'StopCircle',
    category: 'logic',
    description: 'Terminate flow execution',
    defaultConfig: {
      message: 'Thank you!',
      track_completion: true
    },
    configFields: [
      { name: 'message', label: 'Final Message', type: 'textarea', placeholder: 'Thank you for using our service!' },
      { name: 'track_completion', label: 'Track Completion', type: 'boolean', defaultValue: true }
    ]
  },
  {
    type: 'button_1_branch',
    label: 'Button 1 Branch',
    icon: 'MessageSquare',
    category: 'communication',
    description: 'Button 1 branch node - Draggable and connectable',
    defaultConfig: {
      content: '',
      buttonNumber: 1,
      isDraggable: true,
      next: ''
    },
    configFields: [
      { name: 'content', label: 'Message Content', type: 'textarea', required: true, placeholder: 'Enter response message...' },
      { name: 'next', label: 'Next Node ID', type: 'text', placeholder: 'node_2' }
    ]
  },
  {
    type: 'button_2_branch',
    label: 'Button 2 Branch',
    icon: 'MessageSquare',
    category: 'communication',
    description: 'Button 2 branch node - Static node',
    defaultConfig: {
      content: '',
      buttonNumber: 2,
      isDraggable: false,
      next: ''
    },
    configFields: [
      { name: 'content', label: 'Message Content', type: 'textarea', required: true, placeholder: 'Enter response message...' },
      { name: 'next', label: 'Next Node ID', type: 'text', placeholder: 'node_2' }
    ]
  },
  {
    type: 'button_3_branch',
    label: 'Button 3 Branch',
    icon: 'MessageSquare',
    category: 'communication',
    description: 'Button 3 branch node - Static node',
    defaultConfig: {
      content: '',
      buttonNumber: 3,
      isDraggable: false,
      next: ''
    },
    configFields: [
      { name: 'content', label: 'Message Content', type: 'textarea', required: true, placeholder: 'Enter response message...' },
      { name: 'next', label: 'Next Node ID', type: 'text', placeholder: 'node_2' }
    ]
  },
  {
    type: 'button_4_branch',
    label: 'Button 4 Branch',
    icon: 'MessageSquare',
    category: 'communication',
    description: 'Button 4 branch node - Static node',
    defaultConfig: {
      content: '',
      buttonNumber: 4,
      isDraggable: false,
      next: ''
    },
    configFields: [
      { name: 'content', label: 'Message Content', type: 'textarea', required: true, placeholder: 'Enter response message...' },
      { name: 'next', label: 'Next Node ID', type: 'text', placeholder: 'node_2' }
    ]
  }
];
