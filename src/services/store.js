import { supabase, STORAGE_BUCKET } from './supabase.js';

const ensureBucketExists = async () => {
  const { data: bucket, error } = await supabase.storage.getBucket(STORAGE_BUCKET);
  if (error && error.status === 404) {
    const { error: createError } = await supabase.storage.createBucket(STORAGE_BUCKET, { public: false });
    if (createError) {
      throw createError;
    }
    return;
  }

  if (error) {
    throw error;
  }

  return bucket;
};

export const uploadFile = async (attachment) => {
  await ensureBucketExists();
  const response = await globalThis.fetch(attachment.url);
  const buffer = await response.arrayBuffer();
  const fileName = `${Date.now()}-${attachment.name}`;

  const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(fileName, Buffer.from(buffer), {
    cacheControl: '3600',
    upsert: false,
  });

  if (error) {
    throw error;
  }

  return fileName;
};

export const createProduct = async ({ name, description, price, storagePath, fileName, createdBy }) => {
  const { error } = await supabase.from('products').insert([
    {
      name,
      description,
      price,
      storage_path: storagePath,
      file_name: fileName,
      created_by: createdBy,
    },
  ]);

  if (error) throw error;
};

export const getProducts = async () => {
  const { data, error } = await supabase.from('products').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return data;
};

export const getProductByName = async (name) => {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .ilike('name', name)
    .limit(1);

  if (error) throw error;
  return data?.[0] || null;
};

export const createSale = async ({ productId, buyerId, buyerTag, price }) => {
  const { error } = await supabase.from('sales').insert([
    {
      product_id: productId,
      buyer_id: buyerId,
      buyer_tag: buyerTag,
      price,
    },
  ]);
  if (error) throw error;
};

export const createPaymentRequest = async ({ productId, buyerId, buyerTag, price, paymentLink }) => {
  const { error } = await supabase.from('payment_requests').insert([
    {
      product_id: productId,
      buyer_id: buyerId,
      buyer_tag: buyerTag,
      price,
      payment_link: paymentLink,
      status: 'pending',
    },
  ]);
  if (error) throw error;
};

export const getReport = async () => {
  const { count: productCount, error: productError } = await supabase.from('products').select('id', { count: 'exact' });
  if (productError) throw productError;

  const { count: saleCount, data: sales, error: saleError } = await supabase
    .from('sales')
    .select('id,price', { count: 'exact' });
  if (saleError) throw saleError;

  const totalRevenue = sales?.reduce((sum, sale) => sum + Number(sale.price || 0), 0) || 0;
  return { productCount, saleCount, totalRevenue };
};

export const createDownloadUrl = async (storagePath) => {
  const expiresIn = 60 * 60 * 24;
  const { data, error } = await supabase.storage.from(STORAGE_BUCKET).createSignedUrl(storagePath, expiresIn);
  if (error) throw error;
  return data.signedUrl;
};
