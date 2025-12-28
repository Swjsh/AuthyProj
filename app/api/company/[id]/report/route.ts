import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs/promises';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const logsDir = path.join(process.cwd(), '..', 'logs');
    const reportPath = path.join(logsDir, `${id}_report.md`);

    try {
      const reportMarkdown = await fs.readFile(reportPath, 'utf-8');

      // Get sources from context file if available
      let sources: { title: string; url: string }[] = [];
      try {
        const contextPath = path.join(logsDir, `${id}_context.json`);
        const contextData = await fs.readFile(contextPath, 'utf-8');
        const context = JSON.parse(contextData);
        sources = context.map((doc: { title?: string; url?: string }) => ({
          title: doc.title || 'Unknown Source',
          url: doc.url || '#'
        }));
      } catch {
        // Context file not available, continue without sources
      }

      return NextResponse.json({
        report_markdown: reportMarkdown,
        generated_at: new Date().toISOString(),
        sources_used: sources
      });
    } catch {
      return NextResponse.json(
        { error: 'Report not found. Run analysis first.' },
        { status: 404 }
      );
    }
  } catch (error) {
    console.error('Report error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
