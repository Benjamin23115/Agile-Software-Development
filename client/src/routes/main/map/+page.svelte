<!--
This Page shows a map with all the locations.
-->

<script lang="ts">
  import { onMount } from 'svelte';
  import { mock_locations } from '$lib/mock_data/locations';  // Import the mock locations

  let mapContainer;

  // Load Google Maps API
  function loadGoogleMaps(apiKey: string) {
    return new Promise((resolve, reject) => {
      if (window.google) return resolve(window.google);

      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&callback=initMap`;
      script.async = true;
      script.defer = true;

      window.initMap = () => resolve(window.google);
      script.onerror = reject;
      document.body.appendChild(script);
    });
  }

  // Geocode address to get lat and lng
  function geocodeAddress(geocoder: google.maps.Geocoder, address: string) {
    return new Promise<{ lat: number, lng: number }>((resolve, reject) => {
      geocoder.geocode({ address: address }, (results, status) => {
        if (status === 'OK') {
          const lat = results[0].geometry.location.lat();
          const lng = results[0].geometry.location.lng();
          resolve({ lat, lng });
        } else {
          reject(`Geocode was not successful for the following reason: ${status}`);
        }
      });
    });
  }

  onMount(async () => {
    const apiKey = 'AIzaSyCNYm_yPDi380vy-3FJttpIeB8WmAMiLdE';  // Replace with your actual API key
    await loadGoogleMaps(apiKey);

    const map = new google.maps.Map(mapContainer, {
      center: { lat: 47.070714, lng: 15.439504 },  // Default center (Graz)
      zoom: 13
    });

    const geocoder = new google.maps.Geocoder();

    // Create markers for each location
    for (const location of mock_locations) {
      if (location.address) {
        try {
          // Get the lat/lng for the location's address
          const { lat, lng } = await geocodeAddress(geocoder, location.address + ', ' + location.city);

          // Create a marker for each location
          const marker = new google.maps.Marker({
            position: { lat, lng },
            map: map,
            title: location.name
          });

          // Create an info window with details about the location
          const infoWindow = new google.maps.InfoWindow({
            content: `
              <h3>${location.name}</h3>
              <p><strong>Rating:</strong> ${location.rating} / 5</p>
              <p><strong>Description:</strong> ${location.description}</p>
              <p><strong>Website:</strong> <a href="${location.website}" target="_blank">${location.website}</a></p>
            `
          });

          marker.addListener('click', () => {
            infoWindow.open(map, marker);
          });
        } catch (error) {
          console.error(`Failed to geocode address for ${location.name}: ${error}`);
        }
      }
    }
  });
</script>

<!-- Welcome Message -->
<h2>Showing a map of all Locations in Graz.</h2>
<p></p>

<!-- Google Map Container -->
<div bind:this={mapContainer} style="width: 100%; height: 500px;"></div>