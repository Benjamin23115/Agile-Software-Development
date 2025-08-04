<script lang="ts">
  let mood = '';
  let category = '';
  let openNow = false;
  let recommendations: any[] = [];
  let loading = false;
  let error = '';
  let isArabicUser = false;

  // Default moods and categories
  const defaultMoods = [
    { value: '', label: 'Select mood' },
    { value: 'productive', label: 'Productive' },
    { value: 'relaxed', label: 'Relaxed' },
    { value: 'active', label: 'Active' },
    { value: 'hungry', label: 'Hungry' },
    { value: 'tired', label: 'Tired' }
  ];

  const defaultCategories = [
    { value: '', label: 'Any' },
    { value: 'Co-Working', label: 'Co-Working' },
    { value: 'Gym', label: 'Gym' },
    { value: 'Restaurant', label: 'Restaurant' }
  ];

  // Arabic moods and activities
const arabicMoods = [
  { value: '', label: 'اختر المزاج' },
  { value: 'calm', label: 'هادئ' },
  { value: 'heritage', label: 'تراث' },
  { value: 'luxury', label: 'فاخر' },
  { value: 'pride', label: 'فخر' },
  { value: 'family', label: 'عائلي' }
];

const arabicCategories = [
  { value: '', label: 'اختر النشاط' },
  { value: 'riding_farm', label: 'مزرعة ركوب' },
  { value: 'event_venue', label: 'مكان فعالية' },
  { value: 'outdoor_desert_ride', label: 'ركوب صحراء خارجي' },
  { value: 'private_riding_club', label: 'نادي ركوب خاص' },
  { value: 'activity_farm', label: 'مزرعة نشاطات' }
];

  //options based on user type
  $: moods = isArabicUser ? arabicMoods : defaultMoods;
  $: categories = isArabicUser ? arabicCategories : defaultCategories;

  async function getRecommendations() {
    loading = true;
    error = '';
    recommendations = [];
    try {
      const res = await fetch('/api/recommendations', { //replace with db link
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mood, category, openNow, isArabicUser })
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      recommendations = data.recommendations;
    } catch (e: any) {
      error = e.message;
    }
    loading = false;
  }
</script>

<style>
  .card-list {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    margin-top: 1rem;
  }
  .card {
    background: #fff;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.08);
    padding: 1rem;
    width: 280px;
    display: flex;
    flex-direction: column;
    transition: box-shadow 0.2s;
  }
  .card:hover {
    box-shadow: 0 4px 16px rgba(0,0,0,0.16);
  }
  .card-title {
    font-size: 1.2rem;
    font-weight: bold;
    margin-bottom: 0.5rem;
  }
  .card-category {
    font-size: 0.95rem;
    color: #666;
    margin-bottom: 0.5rem;
  }
  .card-hours {
    font-size: 0.9rem;
    color: #888;
    margin-bottom: 0.5rem;
  }
  .card-description {
    font-size: 0.95rem;
    margin-bottom: 0.5rem;
  }
  .card-link {
    margin-top: auto;
    color: #0070f3;
    text-decoration: none;
    font-weight: 500;
  }
  .card-link:hover {
    text-decoration: underline;
  }
  .arabic-label {
    margin-left: 0.5em;
    font-weight: bold;
    color: #0070f3;
  }
</style>

<h2>Recommend Me</h2>
<form on:submit|preventDefault={getRecommendations}>
  <label>
  <input type="checkbox" bind:checked={isArabicUser} />
  <span class="arabic-label">Arabic User / المستخدم العربي</span>
  </label>
  <br>
  <label>
    Mood:
    <select bind:value={mood}>
      {#each moods as m}
        <option value={m.value}>{m.label}</option>
      {/each}
    </select>
  </label>
  <label>
    {isArabicUser ? 'Activity:' : 'Category:'}
    <select bind:value={category}>
      {#each categories as c}
        <option value={c.value}>{c.label}</option>
      {/each}
    </select>
  </label>
  <label>
    <input type="checkbox" bind:checked={openNow} />
    Open Now
  </label>
  <button type="submit" disabled={loading}>Get Recommendations</button>
</form>

{#if loading}
  <p>Loading...</p>
{/if}
{#if error}
  <p style="color: red">{error}</p>
{/if}
{#if recommendations.length}
  <h3>Recommendations:</h3>
  <div class="card-list">
    {#each recommendations as rec}
      <div class="card">
        <div class="card-title">{rec.name}</div>
        <div class="card-category">{rec.category}</div>
        <div class="card-hours">{rec.opening_hours}</div>
        {#if rec.description}
          <div class="card-description">{rec.description}</div>
        {/if}
        <a
          class="card-link"
          href={rec.url ?? `/locations/${rec.id}`}
          target="_blank"
          rel="noopener"
        >
          View Details
        </a>
      </div>
    {/each}
  </div>
{:else if !loading && !error}
  <p>No recommendations yet.</p>
{/if}