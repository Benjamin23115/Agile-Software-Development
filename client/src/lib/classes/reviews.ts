import { writable, derived, get, type Readable} from 'svelte/store';
import { browser } from '$app/environment';
import { mock_locations } from "$lib/mock_data/locations";

export interface Review {
  id: number;
  locationId: number;
  author: string;
  rating: number;
  text: string;
  date: string;
}

function loadReviews(): Review[] {
    try {
      return JSON.parse(localStorage.getItem('reviews') || '[]');
    } catch {
      return [];
    }
  }


  function saveReviews(list: Review[]) {
    localStorage.setItem('reviews', JSON.stringify(list));
  }
  

  export const reviews = writable<Review[]>([]);
  if (browser) {
    reviews.set(loadReviews());
    reviews.subscribe((list) => {
      saveReviews(list);
    });
  }


function findLocationIdByName(name: string): number {
  const match = mock_locations.find(
    (loc) => loc.name.trim().toLowerCase() === name.trim().toLowerCase()
  );
  if (!match) {
    throw new Error(`Location “${name}” not found`);
  }
  return match.id;
}


export function addReview(
    locationId: number,
    author: string,
    rating: number,
    text: string
  )
  {
    reviews.update((list) => {
      const nextId = list.length
        ? Math.max(...list.map((r) => r.id)) + 1
        : 1;
  
      const newReview: Review = {
        id: nextId,
        locationId,
        author,
        rating,
        text,
        date: new Date().toISOString(),
      };
  
      return [...list, newReview];
    });
  }

  export function addReviewByName(data: {
    locationName: string;
    author: string;
    rating: number;
    text: string;
  }) {
    const locationId = findLocationIdByName(data.locationName);
    addReview(locationId, data.author, data.rating, data.text);
  }


export function getReviewsByLocationId(locationId: number): Review[] {
    return get(reviews).filter((r) => r.locationId === locationId);
  }


//Helper function whichs automatically displays all reviews for a specific location
  export function reviewsForLocation(locationId: number): Readable<Review[]> {
    return derived(reviews, ($all) =>
      $all.filter((r) => r.locationId === locationId)
    );
  }




