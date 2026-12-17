let clientPromise;

export async function getSupabase() {
  const config = window.STORE_CONFIG || {};
  if (!config.supabaseUrl || !config.supabaseAnonKey) return null;
  if (!clientPromise) {
    clientPromise = import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm')
      .then(({ createClient }) => createClient(config.supabaseUrl, config.supabaseAnonKey));
  }
  return clientPromise;
}

export function formatPrice(price) {
  if (price === null || price === undefined || price === '') return 'Consulte o valor';
  return Number(price).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function whatsappLink(productName) {
  const message = `Olá! Tenho interesse em ${productName} e gostaria de saber mais.`;
  return `https://wa.me/5535997143298?text=${encodeURIComponent(message)}`;
}

export function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}
