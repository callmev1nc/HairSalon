/**
 * Supabase Client for Vercel Serverless Functions
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseKey);

/**
 * Database helper functions
 */
export const db = {
  customers: {
    getAll: () =>
      supabase
        .from('customers')
        .select('*')
        .order('created_at', { ascending: false }),

    getById: (id) =>
      supabase.from('customers').select('*').eq('customer_id', id).single(),

    create: (data) =>
      supabase
        .from('customers')
        .insert({
          customer_id: data.customerId,
          gender: data.gender,
          face_id: data.faceId,
          favorite_styles: data.favoriteStyles || [],
          blocked_styles: data.blockedStyles || [],
        })
        .select()
        .single(),

    update: (id, data) => {
      const updateData = {};
      if (data.gender !== undefined) updateData.gender = data.gender;
      if (data.faceId !== undefined) updateData.face_id = data.faceId;
      if (data.favoriteStyles !== undefined)
        updateData.favorite_styles = data.favoriteStyles;
      if (data.blockedStyles !== undefined)
        updateData.blocked_styles = data.blockedStyles;

      return supabase
        .from('customers')
        .update(updateData)
        .eq('customer_id', id);
    },

    delete: (id) => supabase.from('customers').delete().eq('customer_id', id),
  },

  hairstyles: {
    getAll: () => supabase.from('hairstyles').select('*'),

    getByGender: (gender) =>
      supabase
        .from('hairstyles')
        .select('*')
        .or(`gender_type.eq.${gender},gender_type.eq.unisex`),

    getById: (id) =>
      supabase.from('hairstyles').select('*').eq('style_id', id).single(),

    create: (data) =>
      supabase
        .from('hairstyles')
        .insert({
          style_id: data.styleId,
          name: data.name,
          gender_type: data.genderType,
          asset_path: data.assetPath,
          description: data.description,
          compatible_face_shapes: data.compatibleFaceShapes || [],
        })
        .select()
        .single(),
  },

  ratings: {
    getAll: () => supabase.from('ratings').select('*'),

    getByCustomer: (customerId) =>
      supabase
        .from('ratings')
        .select('*, hairstyles(*)')
        .eq('customer_id', customerId),

    getByCustomerAndStyle: (customerId, styleId) =>
      supabase
        .from('ratings')
        .select('*')
        .eq('customer_id', customerId)
        .eq('style_id', styleId)
        .single(),

    create: (data) =>
      supabase
        .from('ratings')
        .insert({
          customer_id: data.customerId,
          style_id: data.styleId,
          stars: data.stars,
          notes: data.notes,
        })
        .select()
        .single(),
  },
};

export default db;
