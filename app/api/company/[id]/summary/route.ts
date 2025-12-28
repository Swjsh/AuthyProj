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
    const assessmentPath = path.join(logsDir, `${id}_assessment.json`);

    try {
      const assessmentData = await fs.readFile(assessmentPath, 'utf-8');
      const assessment = JSON.parse(assessmentData);

      // Return the assessment with card copy
      return NextResponse.json({
        company_name: assessment.company_name,
        sector: assessment.sector,
        overall_ethics_rating: assessment.overall_ethics_rating,
        ethics_confidence: assessment.ethics_confidence,
        ethics_tags: assessment.ethics_tags,
        headline_verdict: assessment.headline_verdict,
        short_summary: assessment.short_summary,
        ethics_breakdown: assessment.ethics_breakdown,
        key_evidence_bullets: assessment.key_evidence_bullets,
        card_label: assessment.card_label || `${assessment.overall_ethics_rating} Ethics Profile`,
        card_body: assessment.card_body || assessment.short_summary
      });
    } catch {
      return NextResponse.json(
        { error: 'Company not found or not yet analyzed' },
        { status: 404 }
      );
    }
  } catch (error) {
    console.error('Summary error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
