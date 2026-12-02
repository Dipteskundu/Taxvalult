import type { Metadata } from 'next';
import VerifyEmailForm from './verify-email-form';

export const metadata: Metadata = {
  title: 'Verify email',
  description: 'Confirm your email address to activate your TaxVault account.',
  alternates: { canonical: '/verify-email' },
  robots: { index: false, follow: true },
};

export default function VerifyEmailPage() {
  return <VerifyEmailForm />;
}
