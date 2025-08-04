<!---
This is the home page of our web site!
--->

<script lang="ts">
  import { Location } from '$lib/classes/location.js';
  import { mock_locations } from '$lib/mock_data/locations.js';

  export let data;

  let todays_picks: Location[] = [];
  for (let i = 0; i < Math.ceil(Math.random() * 3); i++) {
    const randomLocation = mock_locations[Math.floor(Math.random() * mock_locations.length)];
    if (randomLocation) todays_picks.push(randomLocation);
  }
</script>

<div class="main">
<h1>Welcome, {data.user.username}!</h1>
</div>

<div class="content">
  <div class="picks">
    <h2>Today's picks:</h2>

    {#each todays_picks as location}
    <div class="location-item">
      <h3>{location.name}</h3>
      <p><strong>{location.rating} / 5</strong></p>
      <p><strong>Category: </strong> {location.category.toString()}</p>
      <p><strong>Description: </strong> {location.description}</p>
      <br>
      <p><strong>Address: </strong> {location.address}, {location.plz.toString()} {location.city}</p>
      <p><strong>Open now: </strong> {location.opening_hours}</p>
      <p><strong>Parking: </strong> {location.parking}</p>
      <br>
      <p><strong>Website: </strong><a href="{location.website}"> {location.website}</a></p>
    </div>
    {/each}
  </div>

  <div class="user-dashboard">
    <h2>User Dashboard - {data.user.username}</h2>
    {#if data.user.username == 'Guest'}
      <p><strong>Dashboard not available as Guest!</strong></p>
    {:else}
      <!---Show user statistics here--->
      <p><strong>Number of reviews: </strong> 0</p>
    {/if}
  </div>
</div>

<style>
  .main {
    text-align: left;
  }

  .content {
    display: flex
  }

  .picks {
    border: 1px solid #ccc;
    border-radius: 16px;
    width: 50vw;
  }

  .user-dashboard {
    border: 1px solid #ccc;
    border-radius: 16px;
    width: 35vw;
  }

  .location-item {
    border: 1px solid #ccc;
    padding: 1rem;
    border-radius: 8px;
    width: auto;
  }
</style>