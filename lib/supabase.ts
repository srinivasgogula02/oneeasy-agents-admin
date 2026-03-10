import { createClient } from '@supabase/supabase-js';

export interface ProjectConfig {
  id: string;
  name: string;
  url: string;
  anonKey: string;
  serviceKey?: string;
}

// This function should only be called on the server
export const getProjects = (): ProjectConfig[] => {
  const projects: ProjectConfig[] = [];
  const envKeys = Object.keys(process.env);

  // Find all indices defined in environment variables
  const indices = new Set<string>();
  const regex = /^NEXT_PUBLIC_AGENT_(\d+)_URL$/;

  envKeys.forEach(key => {
    const match = key.match(regex);
    if (match) {
      indices.add(match[1]);
    }
  });

  // Sort indices numerically for consistent tab order
  const sortedIndices = Array.from(indices).sort((a, b) => parseInt(a) - parseInt(b));

  sortedIndices.forEach(idx => {
    const name = process.env[`NEXT_PUBLIC_AGENT_${idx}_NAME`];
    const url = process.env[`NEXT_PUBLIC_AGENT_${idx}_URL`];
    const anonKey = process.env[`NEXT_PUBLIC_AGENT_${idx}_ANON_KEY`];
    const serviceKey = process.env[`AGENT_${idx}_SERVICE_KEY`] || process.env[`NEXT_PUBLIC_AGENT_${idx}_SERVICE_KEY`];

    if (url && anonKey) {
      projects.push({
        id: `agent_${idx}`,
        name: name || `Agent ${idx}`,
        url,
        anonKey,
        serviceKey,
      });
    }
  });

  return projects;
};

// This can be used on both server and client
export const getSupabaseClient = (config: ProjectConfig) => {
  return createClient(config.url, config.anonKey);
};
