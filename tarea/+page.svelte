<script>
  import { enhance } from '$app/forms';
  import { invalidate } from '$app/navigation';

  export let data;

  // Estados locales para edición y mensajes
  let editingId = null;
  let uiMessage = '';
  let uiError = '';

  // Datos del formulario crear
  let createTitle = '';
  let createBody = '';

  // Datos del formulario editar
  let editTitle = '';
  let editBody = '';

  // Empezar edición de un post
  function startEdit(post) {
    editingId = post.id;
    editTitle = post.title;
    editBody = post.body;
    uiError = '';
    uiMessage = '';
  }

  // Cancelar edición
  function cancelEdit() {
    editingId = null;
    editTitle = '';
    editBody = '';
  }

  // enhance para crear
  const enhanceCrear = (form) =>
    enhance(form, async ({ result }) => {
      uiError = '';
      if (result.type === 'failure') {
        uiError = result?.data?.message || 'Error al crear';
        return;
      }
      uiMessage = 'Publicación creada';

      // Refrescar lista desde el servidor
      await invalidate('load:posts');

      // Limpiar form
      createTitle = '';
      createBody = '';
    });

  // enhance para actualizar
  const enhanceActualizar = (form) =>
    enhance(form, async ({ result }) => {
      uiError = '';
      if (result.type === 'failure') {
        uiError = result?.data?.message || 'Error al actualizar';
        return;
      }
      uiMessage = 'Publicación actualizada';

      // Refrescar lista
      await invalidate('load:posts');
      cancelEdit();
    });

  // enhance para eliminar
  const enhanceEliminar = (form) =>
    enhance(form, async ({ result }) => {
      uiError = '';
      if (result.type === 'failure') {
        uiError = result?.data?.message || 'Error al eliminar';
        return;
      }
      uiMessage = 'Publicación eliminada';

      // Refrescar lista
      await invalidate('load:posts');
    });
</script>

<svelte:head>
  <title>CRUD de Publicaciones</title>
</svelte:head>

<h1>CRUD de Publicaciones (JSONPlaceholder)</h1>

<!-- Crear publicación -->
<section>
  <h2>Crear publicación</h2>
  {#if uiError}
    <p style="color:crimson">{uiError}</p>
  {/if}
  {#if uiMessage}
    <p style="color:seagreen">{uiMessage}</p>
  {/if}
  <form method="POST" action="?/crear" use:enhanceCrear>
    <div>
      <label for="title">Título</label>
      <input id="title" name="title" bind:value={createTitle} required />
    </div>
    <div>
      <label for="body">Cuerpo</label>
      <textarea id="body" name="body" bind:value={createBody} required></textarea>
    </div>
    <button type="submit">Crear</button>
  </form>
</section>

<hr />

<!-- Listado de publicaciones -->
<section>
  <h2>Listado</h2>
  {#if !data.posts || data.posts.length === 0}
    <p>No hay publicaciones disponibles.</p>
  {:else}
    <ul>
      {#each data.posts as post (post.id)}
        <li style="margin-bottom:1rem; border:1px solid #ddd; padding:0.75rem; border-radius:8px;">
          <div>
            <strong>ID:</strong> {post.id}
          </div>
          {#if editingId === post.id}
            <!-- Formulario de edición -->
            <form method="POST" action="?/actualizar" use:enhanceActualizar>
              <input type="hidden" name="id" value={post.id} />
              <div>
                <label for={"edit-title-" + post.id}>Título</label>
                <input id={"edit-title-" + post.id} name="title" bind:value={editTitle} required />
              </div>
              <div>
                <label for={"edit-body-" + post.id}>Cuerpo</label>
                <textarea id={"edit-body-" + post.id} name="body" bind:value={editBody} required></textarea>
              </div>
              <button type="submit">Guardar</button>
              <button type="button" on:click={cancelEdit} style="margin-left:0.5rem">Cancelar</button>
            </form>
          {:else}
            <!-- Vista de publicación -->
            <div>
              <strong>Título:</strong> {post.title}
            </div>
            <div>
              <strong>Cuerpo:</strong> {post.body}
            </div>
            <div style="margin-top:0.5rem">
              <button class="Editar" on:click={() => startEdit(post)}>Editar</button>
              <!-- Eliminar -->
              <form method="POST" action="?/eliminar" use:enhanceEliminar style="display:inline-block; margin-left:0.5rem">
                <input type="hidden" name="id" value={post.id} />
                <button class="Eliminar" type="submit" style="color:crimson">Eliminar</button>
              </form>
            </div>
          {/if}
        </li>
      {/each}
    </ul>
  {/if}
</section>

<style>
  section { margin-bottom: 1rem; }
  label { display: block; margin-bottom: 0.25rem; font-weight: 600; }
  input, textarea { width: 100%; max-width: 640px; padding: 0.5rem; margin-bottom: 0.5rem; }
  button { padding: 0.5rem 0.75rem; }
</style>
