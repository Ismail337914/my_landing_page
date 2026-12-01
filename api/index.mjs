// Vercel entry. The filesystem is read-only except /tmp, so demo data lives there
// and may reset on cold starts. For real use, host on a server with a persistent disk.
process.env.DATA_DIR ||= "/tmp/smuze-data";
const { handler } = await import("../server.mjs");
export default handler;
