
<div class="app-layout">
  <aside class="sidebar">
    <nav>
      <a href="/main/home">Home</a><br />
      <a href="/main/all_locations">All Locations</a><br />
      <a href="/main/recommend_me">Recommend Me</a><br />
      <a href="/main/map">Map</a><br />
      <a href="/main/account">Account</a><br />
      <a href="/main/about">About BESTELEBEN</a><br />
    </nav>
  </aside>
  <main>
    <slot />
  </main>
</div>

<style>
  .app-layout {
    display: flex;
    min-height: 100vh;
  }

  .sidebar {
    width: 15vw;
    background: #f0f0f0;
    padding: 1rem;
  }

  main {
    flex: 1;
    padding: 2rem;
  }
</style>
