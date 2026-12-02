import type { Metadata } from 'next';
import AcceptInviteForm from './accept-invite-form';

export const metadata: Metadata = {
  title: 'Accept invitation',
  description: 'Accept your invitation and join your team’s TaxVault workspace.',
  alternates: { canonical: '/accept-invite' },
  robots: { index: false, follow: true },
};

export default function AcceptInvitePage() {
  return <AcceptInviteForm />;
}
