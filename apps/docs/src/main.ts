const app = document.querySelector<HTMLDivElement>('#app');

if (!app) {
  throw new Error('Documentation app root was not found.');
}

app.innerHTML = `
  <main style="font-family: system-ui, sans-serif; max-width: 960px; margin: 0 auto; padding: 48px 24px; line-height: 1.6;">
    <p style="text-transform: uppercase; letter-spacing: 0.2em; color: #2563eb; font-weight: 700;">Documentation</p>
    <h1 style="font-size: 3rem; margin: 0.5rem 0;">TPT Library</h1>
    <p>Open-source library management and discovery platform documentation.</p>
    <section>
      <h2>API reference</h2>
      <p>The generated OpenAPI document is available at <code>/openapi.json</code>.</p>
    </section>
    <section>
      <h2>Deployment</h2>
      <p>Use Docker Compose for local development, VPS, and LAN self-hosting.</p>
    </section>
  </main>
`;