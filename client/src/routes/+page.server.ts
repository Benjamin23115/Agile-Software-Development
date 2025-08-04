//This file contains the logic for redirecting the user based on availabel cookies.

import { redirect } from '@sveltejs/kit';

export function load({ cookies }) {
  const session = cookies.get('session');
  if (session) {
    throw redirect(303, 'main/home/');
  }
  throw redirect(303, '/login');
}