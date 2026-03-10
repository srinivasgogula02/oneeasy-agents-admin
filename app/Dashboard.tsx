'use client';

import { useState, useEffect, useCallback, ReactNode } from 'react';
import { ProjectConfig } from '@/lib/supabase';

type UserData = Record<string, string | number | boolean | null | object>;

interface DashboardProps {
    initialProjects: ProjectConfig[];
}

export default function Dashboard({ initialProjects }: DashboardProps) {
    const [activeProjectId, setActiveProjectId] = useState<string | null>(
        initialProjects.length > 0 ? initialProjects[0].id : null
    );
    const [users, setUsers] = useState<UserData[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<ReactNode | null>(null);

    const fetchUsers = useCallback(async (projectId: string) => {
        const project = initialProjects.find((p) => p.id === projectId);
        if (!project) return;

        setLoading(true);
        setError(null);
        try {
            const response = await fetch(`/api/users?projectId=${projectId}`);
            const data = await response.json();

            if (!response.ok) {
                setError(
                    <div style={{ textAlign: 'left', maxWidth: '600px', margin: '0 auto' }}>
                        <p><strong>Error:</strong> {data.error}</p>
                        <div style={{ marginTop: '16px', fontSize: '0.8rem', opacity: 0.8 }}>
                            <p style={{ fontWeight: 600, marginBottom: '4px' }}>How to fix:</p>
                            <ul style={{ paddingLeft: '20px' }}>
                                <li>You MUST provide the Service Role Key to read <code>auth.users</code>.</li>
                                <li>In your <code>.env</code> file, add: <code>AGENT_N_SERVICE_KEY=&quot;your-secret-key&quot;</code></li>
                                <li>You can find this key in Supabase Dashboard &gt; Settings &gt; API &gt; <code>service_role</code> secret.</li>
                            </ul>
                        </div>
                    </div>
                );
                setUsers([]);
                return;
            }

            if (data.users && Array.isArray(data.users)) {
                // Formatting the auth.users object for a clean table display
                const formattedUsers = data.users.map((u: {
                    id: string;
                    email?: string;
                    phone?: string;
                    app_metadata?: { provider?: string };
                    created_at: string;
                    last_sign_in_at?: string;
                }) => ({
                    id: u.id,
                    email: u.email || 'N/A',
                    phone: u.phone || 'N/A',
                    provider: u.app_metadata?.provider || 'N/A',
                    created_at: new Date(u.created_at).toLocaleString(),
                    last_sign_in: u.last_sign_in_at ? new Date(u.last_sign_in_at).toLocaleString() : 'Never',
                }));
                setUsers(formattedUsers);
            } else {
                setUsers([]);
            }

        } catch (err: unknown) {
            console.error('API fetch error:', err);
            setError(
                <div style={{ textAlign: 'left', maxWidth: '600px', margin: '0 auto' }}>
                    <p><strong>Error:</strong> Failed to fetch users from server.</p>
                </div>
            );
            setUsers([]);
        } finally {
            setLoading(false);
        }
    }, [initialProjects]);

    useEffect(() => {
        if (activeProjectId) {
            fetchUsers(activeProjectId);
        }
    }, [activeProjectId, fetchUsers]);

    if (initialProjects.length === 0) {
        return (
            <div className="empty-state">
                <h2>No projects configured</h2>
                <p>Please add NEXT_PUBLIC_AGENT_N_* environment variables to your .env file.</p>
            </div>
        );
    }

    return (
        <>
            <div className="tabs-container">
                {initialProjects.map((project) => (
                    <div
                        key={project.id}
                        className={`tab ${activeProjectId === project.id ? 'active' : ''}`}
                        onClick={() => setActiveProjectId(project.id)}
                    >
                        {project.name}
                    </div>
                ))}
            </div>

            <div className="table-container">
                {loading ? (
                    <div className="empty-state">Loading users...</div>
                ) : error ? (
                    <div className="empty-state" style={{ color: 'var(--destructive)' }}>
                        <p>{error}</p>
                    </div>
                ) : users.length === 0 ? (
                    <div className="empty-state">No users found in this project.</div>
                ) : (
                    <table className="table">
                        <thead>
                            <tr>
                                {Object.keys(users[0]).map((key) => (
                                    <th key={key}>{key}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((user, idx) => (
                                <tr key={idx}>
                                    {Object.values(user).map((value, i) => (
                                        <td key={i}>
                                            {typeof value === 'boolean' ? (
                                                <span className="badge">{value ? 'Yes' : 'No'}</span>
                                            ) : typeof value === 'object' && value !== null ? (
                                                JSON.stringify(value)
                                            ) : (
                                                String(value ?? '')
                                            )}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </>
    );
}
