import './globals.css';

export const metadata = {
  title: 'Resend RAG Assistant',
  description: 'AI-powered documentation search for Resend',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased bg-white text-slate-900">
        {children}
      </body>
    </html>
  );
}