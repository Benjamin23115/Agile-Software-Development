<!---
On this page, the user should be able to see all locations and filter them based on category, rating, etc.
--->

<script lang="ts">
  import { goto } from "$app/navigation";
  import { mock_locations } from "$lib/mock_data/locations";
  import FilterDropdown from "./filter_dropdown.svelte";

  let locations = $state(mock_locations);

  let search_input = '';

  function showDetails(location_id: number) {
    goto('all_locations/' + location_id)
  }
</script>

<div class="main">
  <h2>All Locations</h2>
  <FilterDropdown
    apply={(category, open_now) => {
      if(category == 'Workspace') category = 'Co-Working'
      locations = mock_locations.filter((location) => location.category == category);
      if(category == 'All') locations = mock_locations;

      if(open_now) {
        locations = locations.filter((location) => location.opening_hours == 'Open now' || location.opening_hours == '24/7 Access');
      }
    }}/>

  <input type="text" placeholder="search" id="search_input" bind:value={search_input} oninput={(e) => {
    if(search_input.trim() == '') {
      locations = mock_locations;
      return;
    }
    locations = locations.filter((loc) => loc.name.toLowerCase().includes(search_input.toLowerCase()));
  }}>

  <div class="all-locations">
    {#if locations.length <= 0}
      <p><strong>No locations found!</strong></p>
    {:else}
      {#each locations as location, i}
        <!---REPLACE ALL h1's with images--->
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
          <button onclick={() => showDetails(location.id)}>Details</button>
        </div>
      {/each}
    {/if}
  </div>
</div>

<style>
  .main {
    text-align: center;
  }

  .all-locations {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 1rem;
    padding: 1rem;
  }

  .location-item {
    border: 1px solid #ccc;
    padding: 1rem;
    border-radius: 8px;
  }

  .location-item:hover {
    transform: scale(1.02);
  }

  
</style>
