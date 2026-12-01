import { NextResponse } from 'next/server';
import { one } from '@/lib/db';
import { getStaff, getClient, agencyScope } from '@/lib/auth';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) return new NextResponse('Not found', { status: 404 });
  const staff = await getStaff();
  type Doc = { filename: string; mime: string; content: Buffer };
  let doc: Doc | null = null;
  if (staff) {
    doc = await one<Doc>(
      `select d.filename, d.mime, d.content from documents d join applications a on a.id = d.application_id
        where d.id = $1 and ($2::uuid is null or a.agency_id = $2)`,
      [id, agencyScope(staff)],
    );
  }
  if (!doc) {
    const client = await getClient();
    if (client) {
      doc = await one<Doc>(
        `select d.filename, d.mime, d.content from documents d join applications a on a.id = d.application_id
          where d.id = $1 and a.client_id = $2 and d.client_visible`,
        [id, client.id],
      );
    }
  }
  if (!doc) return new NextResponse('Not found', { status: 404 });
  return new NextResponse(new Uint8Array(doc.content), {
    headers: {
      'Content-Type': doc.mime,
      'Content-Disposition': `attachment; filename="${doc.filename.replace(/["\\\r\n]/g, '_')}"`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
