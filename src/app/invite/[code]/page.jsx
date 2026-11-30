import InviteClient from './InviteClient';

// This is required for static export with dynamic routes
export function generateStaticParams() {
  return [{ code: 'join' }];
}

export default function InvitePage() {
  return <InviteClient />;
}
