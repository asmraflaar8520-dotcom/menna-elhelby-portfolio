// Serves the teacher's display portrait from the private Blob store.
// The image itself is not part of the site code and has no public URL.
export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.status(405).end();
    return;
  }
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  const url = process.env.PORTRAIT_BLOB_URL;
  if (!token || !url) {
    res.status(404).end();
    return;
  }
  try {
    const upstream = await fetch(url, {
      headers: { authorization: `Bearer ${token}` },
    });
    if (!upstream.ok) {
      res.status(502).end();
      return;
    }
    const buf = Buffer.from(await upstream.arrayBuffer());
    res.setHeader('Content-Type', 'image/jpeg');
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('Content-Disposition', 'inline');
    res.status(200).send(buf);
  } catch (e) {
    res.status(502).end();
  }
}
