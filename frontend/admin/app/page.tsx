// Normally never shown: next.config.mjs forwards this address to the main site.
export default function MovedPage() {
  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', padding: '48px 24px', textAlign: 'center' }}>
      <h1 style={{ fontSize: 22, marginBottom: 12 }}>The admin console has moved</h1>
      <p>
        Please use <a href="https://jobs.torbbitrealty.com/login">jobs.torbbitrealty.com</a> and sign in with your admin account.
      </p>
    </main>
  );
}
