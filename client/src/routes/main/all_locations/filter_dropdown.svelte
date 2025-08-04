<script lang="ts">
    import { slide } from "svelte/transition";

  export let apply: (category: string, open_now: boolean) => void;

  let open = false;
  let chosen_category = 'All';
  let open_now = false;

  const categories = ['All', 'Restaurant', 'Gym', 'Workspace'];

  function applyFilter() {
    apply?.(chosen_category, open_now);
    open = false;
  }
</script>


<div class="dropdown">
  <button onclick={() => (open = !open)} id="filter_btn">Filter</button>
  <br>

  {#if open}
  <div transition:slide>
    <strong>Category:</strong>
    <div class="categories">
      {#each categories as category}
        <button class:selected={category == chosen_category} onclick={() => (chosen_category = category)} id="{category}_btn">{category}</button>
      {/each}
    </div>
    <label>
      <input type="checkbox" bind:checked={open_now}>
      open now
    </label>
    <br>
    <button onclick={applyFilter} id="filter_apply_btn">Apply</button>
  </div>
  {/if}
</div>

<style>
  .dropdown {
    border: 2px solid #ccc;
    border-radius: 8px;
    background-color: bisque;
    display: flex;
    flex-direction: column;
    width: auto;
    justify-content: flex-end;
    margin-bottom: 1rem;
  }

  .categories {
    justify-content: center;
    text-decoration: underline;
  }

  .categories .selected {
    background-color: green;
  }
</style>