import { NextRequest, NextResponse } from 'next/server';
import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs/promises';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const companyName = id.replace(/_/g, ' ');
  const timestamp = new Date().toISOString();
  
  // Log to file
  const logsDir = path.join(process.cwd(), '..', 'logs');
  const apiLogPath = path.join(logsDir, 'api_requests.log');
  
  const logEntry = `[${timestamp}] ANALYZE REQUEST: ${companyName} (id: ${id})\n`;
  await fs.appendFile(apiLogPath, logEntry).catch(() => {});

  return new Promise<NextResponse>((resolve) => {
    const srcDir = path.join(process.cwd(), '..', 'src');
    const venvPython = path.join(process.cwd(), '..', 'venv', 'Scripts', 'python.exe');
    
    // Run the Python CLI with groq provider
    const pythonProcess = spawn(venvPython, [
      'main.py',
      companyName,
      '--provider', 'groq',
      '--limit', '5'
    ], {
      cwd: srcDir,
      shell: false,
      env: { ...process.env }
    });

    let stdout = '';
    let stderr = '';

    pythonProcess.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    pythonProcess.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    pythonProcess.on('close', async (code) => {
      const resultLog = `[${new Date().toISOString()}] ANALYZE RESULT: ${companyName} - code: ${code}\nSTDOUT: ${stdout.slice(0, 500)}\nSTDERR: ${stderr.slice(0, 500)}\n---\n`;
      await fs.appendFile(apiLogPath, resultLog).catch(() => {});
      
      if (code === 0) {
        resolve(NextResponse.json({
          success: true,
          message: 'Analysis complete',
          output: stdout
        }));
      } else {
        resolve(NextResponse.json(
          { 
            success: false, 
            error: 'Analysis failed',
            details: stderr || stdout,
            code: code
          },
          { status: 500 }
        ));
      }
    });

    pythonProcess.on('error', async (error) => {
      const errorLog = `[${new Date().toISOString()}] ANALYZE ERROR: ${companyName} - ${error.message}\n---\n`;
      await fs.appendFile(apiLogPath, errorLog).catch(() => {});
      
      resolve(NextResponse.json(
        { 
          success: false, 
          error: 'Failed to start analysis',
          details: error.message
        },
        { status: 500 }
      ));
    });

    // Timeout after 120 seconds
    setTimeout(() => {
      pythonProcess.kill();
      resolve(NextResponse.json(
        { success: false, error: 'Analysis timed out' },
        { status: 504 }
      ));
    }, 120000);
  });
}
