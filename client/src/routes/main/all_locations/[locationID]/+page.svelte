<script lang="ts">
  import { goto } from "$app/navigation";
  import { page } from "$app/stores";
  import { CoWorking, Gym, Restaurant } from "$lib/classes/location";
  import { mock_locations } from "$lib/mock_data/locations";
  import {reviewsForLocation, addReview, type Review} from '$lib/classes/reviews';

  const location_id = parseInt($page.params.locationID);
  

  const location = mock_locations.find((loc) => loc.id == location_id);
  if(!location) {
    goto('../../errors/general'); //Should not work (also throws error) but still does what i want so i guess fine for now
  }

  const reviews = reviewsForLocation(location_id);  // subscribing to a reviews store so that new reviews get automatically displayed
  let author = '';  //Could be automatically the user if login gets implemented
  let rating = 5;
  let text = '';

  $:formValid = author.trim().length > 0 &&
  typeof rating === 'number' &&
  rating >= 1 &&
  rating <= 5 &&
  text.trim().length > 0; 

  function submitReview() {
    console.log({ location_id, author, rating, text, formValid });
    addReview(location_id, author, rating, text);
    author = '';
    rating = 5;
    text = '';
  }

</script>

<div class="main">
  <h1>Details for {location?.name}</h1>
  <p><strong>Rated {location?.rating} / 5</strong></p>
  <p><strong>Category: </strong> {location?.category.toString()}</p>
  <br>
  <p class="description">{location?.description}</p>
  <br>
  <p><strong>Address: </strong> {location?.address}, {location?.plz.toString()} {location?.city}</p>
  <p><strong>Open now: </strong> {location?.opening_hours}</p>
  <p><strong>Parking: </strong> {location?.parking}</p>
  <br>
  <p><strong>Website: </strong><a href="{location?.website}"> {location?.website}</a></p>
  <p><strong>Email: </strong><a href="mailto:{location?.email}"> {location?.email}</a></p>
  <p><strong>Phone: </strong> {location?.phone}</p>
  <br>

  {#if location instanceof Restaurant}
    <div class="Restaurant">
      <h3>Restaurant Info</h3>
      <p><strong>Type: </strong> {location.type}</p>
      <p><strong>Cuisine: </strong> {location.cuisine}</p>
      <p><strong>Food Info: </strong> {location.info}</p>
      <p><strong>Price: </strong> {location.price}</p>
      <p><strong>Outdoor seating available: </strong> {location.seating ? "Yes" : "No"}</p>
      <p><strong>Takeaway: </strong> {location.takeaway ? "Yes" : "No"}</p>
      <p><strong>Pet Friendly: </strong> {location.pet_friendly ? "Yes" : "No"}</p>
    </div>
  {:else if location instanceof Gym}
    <div class="Gym">
      <h3>Gym Info</h3>
      <p><strong>Trainers available: </strong> {location.trainers_available ? "Yes" : "No"}</p>
      <p><strong>Classes: </strong> {location.classes}</p>
      <p><strong>Free Trial available: </strong> {location.free_trial ? "Yes" : "No"}</p>
      <p><strong>Membership required: </strong> {location.membership_required ? "Yes" : "No"}</p>
      <p><strong>Sauna / Wellness available: </strong> {location.sauna_wellness ? "Yes" : "No"}</p>
      <p><strong>Available equipment: </strong> {location.equipment}</p>
      <p><strong>Personal training available: </strong> {location.personal_training ? "Yes" : "No"}</p>
      <p><strong>Childcare available: </strong> {location.childcare ? "Yes" : "No"}</p>
    </div>
  {:else if location instanceof CoWorking}
    <div class="CoWorking">
      <h3>CoWorkspace Info</h3>
      <p><strong>Internet speed: </strong> {location.internet_speed}</p>
      <p><strong>Number meeting rooms: </strong> {location.meeting_rooms}</p>
      <p><strong>Type of kitchen: </strong> {location.kitchen}</p>
      <p><strong>Type of seating: </strong> {location.seating}</p>
      <p><strong>On-site activities: </strong> {location.activities}</p>
    </div>
  {/if}
  <div class="reviews">
    <h2>User reviews</h2>
    {#if $reviews.length > 0}
    <ul>
    {#each $reviews as r}
        <strong>{r.author}</strong>
        ({new Date(r.date).toLocaleDateString()}) rated {r.rating}/5
        <p>{r.text}</p>
    {/each}
    </ul>
  {:else}
    <p class="description">No reviews yet!</p>
  {/if}

  <h3>Add your review</h3>
  <form on:submit|preventDefault={submitReview} class="review-form">
    <fieldset>
      <legend>Write a review</legend>
  
      <label for="author">Your name</label>
        <input
          type="text"
          bind:value={author}
          placeholder="e.g. Maximilian Müller"
          minlength="2"
          required
        />
  
        <label for="rating">Rating (1–5)</label>
        <input
          type="number"
          bind:value={rating}
          min="1"
          max="5"
          required
        />
      
  
      <label for="text">Your review</label>
        <textarea
          id="text"
          bind:value={text}
          placeholder="What did you think?"
          minlength="5"
          rows="4"
          required
        ></textarea>
      
      <div class="form-actions">
        <button type="submit" disabled={!formValid}>
          Submit review
        </button>
      </div>
    </fieldset>
  </form>

  </div>
</div>

<style>
  .main {
    text-align: center;
  }

  .description {
    font-style: italic;
    font-size: 1.1rem;
  }

  /* individual customization for different categories is possible in here if neccesary */

  .review-form fieldset {
  display: grid;
  grid-template-columns: 120px 1fr;
  grid-gap: 0.75rem 1rem;
  max-width: 500px;
  margin: 1rem auto;
  padding: 1rem;
  border: 1px solid #ccc;
  border-radius: 4px;
}

.review-form legend {
  grid-column: 1 / -1;
  text-align: center;
}

.review-form label {
  justify-self: end;
  align-self: center;
}

.review-form input {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid #ccc;
  border-radius: 3px;
}

.review-form textarea {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid #ccc;
  border-radius: 3px;
  min-height: 6rem;
  resize: vertical;
}

.review-form .form-actions {
  grid-column: 2;
  justify-self: start;
}

.review-form button[disabled] {
  opacity: 0.6;
  cursor: not-allowed;
}

</style>