import type { Metadata } from 'next';
import RegisterForm from './register-form';

export const metadata: Metadata = {
  title: 'Create a workspace',
  description:
    'Create a free TaxVault workspace for your tax team — no credit card required. You become the Org Admin.',
  alternates: { canonical: '/register' },
};

export default function RegisterPage() {
  return <RegisterForm />;
}
