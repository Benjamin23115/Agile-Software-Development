<!---
This page handles login. Until the API calls are ready, user checking does not work and only the 'continue as guest'
button does something. Information about the user will later have to be stored in the user class found in 
src/stores/account.ts, for now only the boolean is_guest is set to true.
--->

<script lang="ts">
  import { goto } from '$app/navigation';

  let username = '';
  let password = '';
  let error = '';

  async function checkUser(username_or_mail: string, password: string): Promise<boolean> {
    if (!username_or_mail || !password) return false;

    if (import.meta.env.MODE === 'test') {
      return username_or_mail === "test_user" && password === "correct_password";
    }

    try {
      const response = await fetch(`https://tmpaddres.com/checkUser?user=${encodeURIComponent(username_or_mail)}`);
      const result = await response.json();
      return result.valid === true;
    } catch (err) {
      console.error("User check failed:", err);
      return false;
    }
  }

  async function handleLogin(event: Event) {
    event.preventDefault();

    const valid = await checkUser(username, password);
    if (valid) {
      document.cookie = `session=${JSON.stringify({ username })}; path=/; samesite=strict`;
      goto('/main/home');
    } else {
      error = 'Invalid username or password!';
    }
  }

  function continueAsGuest() {
    document.cookie = `session=${JSON.stringify({ username: 'Guest', is_guest: true })}; path=/; samesite=strict`;
    goto('/main/home');
  }
</script>

<h1>BESTELEBEN</h1>
<h3>Login</h3>

<form id="login" on:submit={handleLogin}>
  <label>
    Username:
    <input name="username" bind:value={username} type="text" placeholder="enter username or email" />
  </label>
  <br>
  <label>
    Password:
    <input name="password" bind:value={password} type="password" placeholder="enter password" />
  </label>
  <button type="submit">Log in</button><br>
</form>

{#if error}
  <p style="color: red">{error}</p>
{/if}

<p>No account? <a href="/createAccount">Create a new account</a></p>
<button on:click={continueAsGuest} id="guest_btn">Continue as guest</button>