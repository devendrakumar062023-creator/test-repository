import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type FlowStatus = 'draft' | 'active' | 'paused' | 'archived';
export type NodeType = 'message' | 'button_message' | 'list_message' | 'template' | 'cta_url' | 'form' | 'capture_response' | 'webhook' | 'conditional' | 'flow_message' | 'api' | 'delay' | 'end';
export type ExecutionStatus = 'running' | 'completed' | 'failed' | 'timeout';

export interface Flow {
  id: string;
  user_id: string;
  name: string;
  description: string;
  category: string;
  status: FlowStatus;
  trigger_keywords: string[];
  config: Record<string, any>;
  metadata: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface FlowNode {
  id: string;
  flow_id: string;
  node_id: string;
  node_type: NodeType;
  config: Record<string, any>;
  position: { x: number; y: number };
  created_at: string;
}

export interface FlowExecution {
  id: string;
  flow_id: string;
  user_phone: string;
  status: ExecutionStatus;
  current_node: string;
  variables: Record<string, any>;
  started_at: string;
  completed_at?: string;
}
