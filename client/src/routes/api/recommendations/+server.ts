import type { RequestHandler } from '@sveltejs/kit';
import { mock_locations } from '$lib/mock_data/locations';

const moodCategoryMap: Record<string, string[]> = {
  hungry: ['Restaurant'],
  productive: ['Co-Working', 'Gym'],
  relaxed: ['Restaurant', 'Co-Working'],
  active: ['Gym'],
  tired: ['Co-Working', 'Restaurant'],
  //more mappings as needed
};

// Arabic mood mapping, can be adjusted
const arabicMoodCategoryMap: Record<string, string[]> = {
  calm: ['Co-Working'],
  heritage: ['Restaurant'],
  luxury: ['Co-Working', 'Restaurant'],
  //more as needed
};

export const POST: RequestHandler = async ({ request }) => {
  const { mood, category, openNow, isArabicUser } = await request.json();

  let filtered = mock_locations;

  if (isArabicUser) {
    filtered = filtered.filter(loc =>
      (loc.name && /[ء-ي]/.test(loc.name)) //check for arabic letters
      || (loc.description && /[ء-ي]/.test(loc.description))
      || (loc.id && loc.id >= 100) // or by id
    );

    let moodCategories: string[] = [];
    if (mood && arabicMoodCategoryMap[mood.toLowerCase()]) {
      moodCategories = arabicMoodCategoryMap[mood.toLowerCase()];
    }

    if (category) {
      filtered = filtered.filter(loc => loc.category === category);
    } else if (moodCategories.length > 0) {
      filtered = filtered.filter(loc => moodCategories.includes(loc.category));
    }

    if (openNow) {
      filtered = filtered.filter(loc =>
        loc.opening_hours === 'Open now' ||
        loc.opening_hours === '24/7 Access' ||
        loc.opening_hours === 'Flexible'
      );
    }
  } else {
    let moodCategories: string[] = [];
    if (mood && moodCategoryMap[mood.toLowerCase()]) {
      moodCategories = moodCategoryMap[mood.toLowerCase()];
    }

    if (category) {
      filtered = filtered.filter(loc => loc.category === category);
    } else if (moodCategories.length > 0) {
      filtered = filtered.filter(loc => moodCategories.includes(loc.category));
    }

    if (openNow) {
      filtered = filtered.filter(loc =>
        loc.opening_hours === 'Open now' ||
        loc.opening_hours === '24/7 Access' ||
        loc.opening_hours === 'Flexible'
      );
    }
  }

  return new Response(JSON.stringify({ recommendations: filtered }), {
    headers: { 'Content-Type': 'application/json' }
  });
};