import { NextResponse } from 'next/server';
import { getProjects } from '@/lib/supabase';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');

    if (!projectId) {
        return NextResponse.json({ error: 'Project ID is required' }, { status: 400 });
    }

    const projects = getProjects();
    const project = projects.find(p => p.id === projectId);

    if (!project) {
        return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    if (!project.serviceKey) {
        return NextResponse.json({
            error: `Service Role Key is missing for ${project.name}. Please add AGENT_${projectId.split('_')[1]}_SERVICE_KEY to your .env file.`
        }, { status: 403 });
    }

    try {
        const supabase = createClient(project.url, project.serviceKey, {
            auth: {
                autoRefreshToken: false,
                persistSession: false
            }
        });

        const { data: { users }, error } = await supabase.auth.admin.listUsers();

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json({ users });
    } catch (error: unknown) {
        const msg = error instanceof Error ? error.message : 'Internal server error';
        return NextResponse.json({ error: msg }, { status: 500 });
    }
}
