// Server-side: carga y acciones CRUD
import { fail } from '@sveltejs/kit';

/** @type {import('./$types').PageServerLoad} */
export async function load({ fetch, depends }) {
  // Declarar dependencia para invalidate('load:posts')
  depends('load:posts');

  const res = await fetch('https://jsonplaceholder.typicode.com/posts');
  if (!res.ok) {
    // Falla de fetch de la API
    throw new Error('No se pudo obtener publicaciones');
  }
  const posts = await res.json();

  // Mostrar solo primeros 20 para UX
  return {
    posts: posts.slice(0, 20)
  };
}

export const actions = {
  /** Crear publicación */
  crear: async ({ request, fetch }) => {
    const formData = await request.formData();
    const title = (formData.get('title') || '').toString().trim();
    const body = (formData.get('body') || '').toString().trim();

    if (!title) return fail(400, { message: 'Título requerido', errors: { title: 'Título requerido' } });
    if (!body) return fail(400, { message: 'Cuerpo requerido', errors: { body: 'Cuerpo requerido' } });

    const res = await fetch('https://jsonplaceholder.typicode.com/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, body, userId: 1 })
    });

    if (!res.ok) {
      return fail(500, { message: 'Error creando publicación' });
    }

    const created = await res.json(); // JSONPlaceholder devuelve id nuevo (p.ej. 101)

    return {
      success: true,
      created
    };
  },

  /** Actualizar publicación */
  actualizar: async ({ request, fetch }) => {
    const formData = await request.formData();
    const idRaw = formData.get('id');
    const id = Number(idRaw);
    const title = (formData.get('title') || '').toString().trim();
    const body = (formData.get('body') || '').toString().trim();

    if (!id || Number.isNaN(id)) return fail(400, { message: 'ID inválido' });
    if (!title) return fail(400, { message: 'Título requerido', errors: { title: 'Título requerido' } });
    if (!body) return fail(400, { message: 'Cuerpo requerido', errors: { body: 'Cuerpo requerido' } });

    const res = await fetch(`https://jsonplaceholder.typicode.com/posts/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, title, body, userId: 1 })
    });

    if (!res.ok) {
      return fail(500, { message: 'Error actualizando publicación' });
    }

    const updated = await res.json(); // Devuelve objeto actualizado

    return {
      success: true,
      updated
    };
  },

  /** Eliminar publicación */
  eliminar: async ({ request, fetch }) => {
    const formData = await request.formData();
    const idRaw = formData.get('id');
    const id = Number(idRaw);

    if (!id || Number.isNaN(id)) return fail(400, { message: 'ID inválido' });

    const res = await fetch(`https://jsonplaceholder.typicode.com/posts/${id}`, {
      method: 'DELETE'
    });

    if (!res.ok) {
      return fail(500, { message: 'Error eliminando publicación' });
    }

    // JSONPlaceholder responde objeto vacío
    return {
      success: true,
      deletedId: id
    };
  }
};
