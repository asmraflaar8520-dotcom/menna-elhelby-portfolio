// Temporary one-time importer (removed right after use):
// receives the display portrait over POST and stores it in the private Blob store.
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).end();
    return;
  }
  if (!process.env.IMPORT_KEY || req.query.key !== process.env.IMPORT_KEY) {
    res.status(403).end();
    return;
  }
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    res.status(500).json({ error: 'missing blob token' });
    return;
  }
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const body = Buffer.concat(chunks);
  if (body.length < 1000) {
    res.status(400).json({ error: 'body too small', size: body.length });
    return;
  }
  const upstream = await fetch(
    'https://blob.vercel-storage.com?pathname=portrait/display.jpg',
    {
      method: 'PUT',
      headers: {
        authorization: `Bearer ${token}`,
        'x-api-version': '12',
        'x-content-type': 'image/jpeg',
        'x-cache-control-max-age': '0',
        'x-add-random-suffix': '0',
        'x-allow-overwrite': '1',
      },
      body,
    }
  );
  const text = await upstream.text();
  res
    .status(upstream.ok ? 200 : 502)
    .setHeader('Content-Type', 'application/json')
    .end(text);
}
