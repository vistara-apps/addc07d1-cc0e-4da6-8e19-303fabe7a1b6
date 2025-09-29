import { redirect } from 'next/navigation';

export default function HomePage() {
  // Redirect to dashboard for authenticated users
  // In a real app, this would check authentication status
  redirect('/dashboard');
}

