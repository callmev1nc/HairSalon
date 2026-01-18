/**
 * Vercel Serverless Function for Customers API
 */

import { db } from './_lib/supabase.js';

// Helper to generate customer ID
function generateId() {
  return 'C' + Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

// GET all customers or customer by ID
export async function GET(request) {
  try {
    const url = new URL(request.url);
    const id = url.searchParams.get('id');

    if (id) {
      // Get customer by ID
      const { data: customer, error } = await db.customers.getById(id);

      if (error || !customer) {
        return new Response(JSON.stringify({ error: 'Customer not found' }), {
          status: 404,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      return new Response(JSON.stringify(customer), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Get all customers
    const { data: customers, error } = await db.customers.getAll();

    if (error) throw error;

    return new Response(JSON.stringify(customers || []), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('GET customers error:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

// POST create new customer
export async function POST(request) {
  try {
    const body = await request.json();
    const { gender, faceId } = body;

    // Validate gender
    if (gender && !['male', 'female'].includes(gender)) {
      return new Response(
        JSON.stringify({
          error: 'Invalid gender. Must be either "male" or "female"',
        }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    const customerId = generateId();

    const { data: customer, error } = await db.customers.create({
      customerId,
      gender,
      faceId,
      favoriteStyles: [],
      blockedStyles: [],
    });

    if (error) throw error;

    return new Response(
      JSON.stringify({
        customerId,
        message: 'Customer created successfully',
      }),
      {
        status: 201,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('POST customer error:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

// PUT update customer
export async function PUT(request) {
  try {
    const url = new URL(request.url);
    const id = url.searchParams.get('id');
    const body = await request.json();

    if (!id) {
      return new Response(
        JSON.stringify({ error: 'Customer ID is required' }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    const { data, error } = await db.customers.update(id, body);

    if (error) throw error;

    return new Response(
      JSON.stringify({ message: 'Customer updated successfully' }),
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('PUT customer error:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

// DELETE customer
export async function DELETE(request) {
  try {
    const url = new URL(request.url);
    const id = url.searchParams.get('id');

    if (!id) {
      return new Response(
        JSON.stringify({ error: 'Customer ID is required' }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    const { data, error } = await db.customers.delete(id);

    if (error) throw error;

    return new Response(
      JSON.stringify({ message: 'Customer deleted successfully' }),
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('DELETE customer error:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
