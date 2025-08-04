//This file handles redirects in case the user tries to access the home page without being logged in

import { redirect } from '@sveltejs/kit';

export async function load({cookies}) {
  const session = cookies.get('session');
  if(!session) throw redirect(303, '/login');

  const user = JSON.parse(session);
  
  return { user };
}