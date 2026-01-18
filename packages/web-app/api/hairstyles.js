/**
 * Vercel Serverless Function for Hairstyles API
 */

import { db } from './_lib/supabase.js';

// GET all hairstyles or by gender
export async function GET(request) {
  try {
    const url = new URL(request.url);
    const gender = url.searchParams.get('gender');
    const id = url.searchParams.get('id');

    if (id) {
      // Get hairstyle by ID
      const { data: hairstyle, error } = await db.hairstyles.getById(id);

      if (error || !hairstyle) {
        return new Response(
          JSON.stringify({ error: 'Hairstyle not found' }),
          {
            status: 404,
            headers: { 'Content-Type': 'application/json' },
          }
        );
      }

      return new Response(JSON.stringify(hairstyle), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (gender) {
      // Get hairstyles by gender
      const { data: hairstyles, error } = await db.hairstyles.getByGender(
        gender
      );

      if (error) throw error;

      return new Response(JSON.stringify(hairstyles || []), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Get all hairstyles
    const { data: hairstyles, error } = await db.hairstyles.getAll();

    if (error) throw error;

    return new Response(JSON.stringify(hairstyles || []), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('GET hairstyles error:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

// POST create new hairstyle (admin)
export async function POST(request) {
  try {
    const body = await request.json();

    const { data: hairstyle, error } = await db.hairstyles.create(body);

    if (error) throw error;

    return new Response(
      JSON.stringify({
        hairstyle,
        message: 'Hairstyle created successfully',
      }),
      {
        status: 201,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('POST hairstyle error:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
