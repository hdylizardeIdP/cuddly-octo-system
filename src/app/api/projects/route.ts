import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET() {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Determine user role
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profileError) {
      return NextResponse.json(
        { error: 'Failed to fetch user profile' },
        { status: 500 }
      );
    }

    let query = supabase
      .from('projects')
      .select(
        `*,
        client:profiles!client_id(id, full_name, email, avatar_url),
        provider:profiles!provider_id(id, full_name, email, avatar_url),
        milestones:project_milestones(*)`,
      )
      .order('created_at', { ascending: false });

    if (profile.role === 'provider') {
      query = query.eq('provider_id', user.id);
    } else {
      query = query.eq('client_id', user.id);
    }

    const { data: projects, error: fetchError } = await query;

    if (fetchError) {
      return NextResponse.json(
        { error: fetchError.message },
        { status: 500 }
      );
    }

    return NextResponse.json(projects);
  } catch (error) {
    console.error('Error fetching projects:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Verify the user is a provider
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profileError) {
      return NextResponse.json(
        { error: 'Failed to fetch user profile' },
        { status: 500 }
      );
    }

    if (profile.role !== 'provider') {
      return NextResponse.json(
        { error: 'Only providers can create projects' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { client_id, title, description, total_amount, milestones } = body;

    if (!client_id || !title || !total_amount) {
      return NextResponse.json(
        { error: 'client_id, title, and total_amount are required' },
        { status: 400 }
      );
    }

    // Create the project
    const { data: project, error: projectError } = await supabase
      .from('projects')
      .insert({
        client_id,
        provider_id: user.id,
        title,
        description: description ?? null,
        total_amount,
        status: 'pending',
      })
      .select()
      .single();

    if (projectError) {
      return NextResponse.json(
        { error: projectError.message },
        { status: 500 }
      );
    }

    // Create milestones if provided
    if (milestones && Array.isArray(milestones) && milestones.length > 0) {
      const milestoneRecords = milestones.map(
        (milestone: { title: string; description?: string; amount: number; due_date?: string }, index: number) => ({
          project_id: project.id,
          title: milestone.title,
          description: milestone.description ?? null,
          amount: milestone.amount,
          due_date: milestone.due_date ?? null,
          status: 'pending' as const,
          sort_order: index,
        }),
      );

      const { error: milestoneError } = await supabase
        .from('project_milestones')
        .insert(milestoneRecords);

      if (milestoneError) {
        return NextResponse.json(
          { error: milestoneError.message },
          { status: 500 }
        );
      }
    }

    // Fetch the project with milestones for the response
    const { data: fullProject, error: fetchError } = await supabase
      .from('projects')
      .select('*, milestones:project_milestones(*)')
      .eq('id', project.id)
      .single();

    if (fetchError) {
      return NextResponse.json(
        { error: fetchError.message },
        { status: 500 }
      );
    }

    return NextResponse.json(fullProject, { status: 201 });
  } catch (error) {
    console.error('Error creating project:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
