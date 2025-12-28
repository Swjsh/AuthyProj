import { NextRequest, NextResponse } from 'next/server';
import { spawn } from 'child_process';
import path from 'path';

export async function POST(request: NextRequest) {
  try {
    const { query } = await request.json();

    if (!query || typeof query !== 'string' || query.trim().length === 0) {
      return NextResponse.json(
        { error: 'Query is required' },
        { status: 400 }
      );
    }

    const companyName = query.trim();
    const safeName = companyName.replace(/[^a-zA-Z0-9\s]/g, '').replace(/\s+/g, '_');

    // Check if we have existing analysis
    const logsDir = path.join(process.cwd(), '..', 'logs');
    const assessmentPath = path.join(logsDir, `${safeName}_assessment.json`);

    const fs = await import('fs/promises');
    
    try {
      await fs.access(assessmentPath);
      // Assessment exists - load the score
      const data = await fs.readFile(assessmentPath, 'utf-8');
      const assessment = JSON.parse(data);
      return NextResponse.json({
        id: safeName,
        name: companyName,
        status: 'analyzed',
        score: assessment.overall_ethics_rating,
        sector: assessment.sector
      });
    } catch {
      // No existing assessment
      return NextResponse.json({
        id: safeName,
        name: companyName,
        status: 'new'
      });
    }
  } catch (error) {
    console.error('Search error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
