
export const metadata = {
  description: 'Get in touch with Agios Bible for support, feedback, or partnership inquiries.',
  keywords: ['Agios Bible, contact, support, Bible app, feedback, Christian ministry'],
  openGraph: {
    title: 'Contact | Agios Bible',
    description: 'Get in touch with Agios Bible for support, feedback, or partnership inquiries.',
    type: 'website',
    url: 'https://agios-bible.com/contact',
    siteName: 'Agios Bible',
    locale: 'en_US',
  },
};

export default function MapsLayout({ children }) {
  return (
      <main>
        <div>{children}</div>
      </main>
  );
}