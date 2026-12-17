import { getSupabase, escapeHtml, formatPrice } from '../js/supabase-client.js';

const $ = (selector) => document.querySelector(selector);
const loginPanel = $('#login-panel');
const setupMessage = $('#setup-message');
const deniedPanel = $('#denied-panel');
const dashboard = $('#dashboard');
const loginForm = $('#login-form');
const productForm = $('#product-form');
let supabase;
let currentUser;

function showOnly(panel) {
  [loginPanel, setupMessage, deniedPanel, dashboard].forEach((item) => { item.hidden = item !== panel; });
}

async function renderSession(session) {
  currentUser = session?.user || null;
  if (!currentUser) { showOnly(loginPanel); return; }
  const { data, error } = await supabase.from('store_admins').select('user_id').eq('user_id', currentUser.id).maybeSingle();
  if (error || !data) { showOnly(deniedPanel); return; }
  showOnly(dashboard);
  await loadProducts();
}

async function loadProducts() {
  const list = $('#product-list');
  list.innerHTML = '<p class="empty-inventory">Carregando catálogo…</p>';
  const { data, error } = await supabase.from('products')
    .select('id,name,description,category,price,payment_terms,stock,image_url,is_published,sort_order')
    .order('sort_order', { ascending: true }).order('created_at', { ascending: false });
  if (error) { list.innerHTML = `<p class="empty-inventory">${escapeHtml(error.message)}</p>`; return; }
  $('#product-count').textContent = `${data.length} produto${data.length === 1 ? '' : 's'}`;
  list.innerHTML = data.length ? data.map((product) => `
    <article class="admin-product">
      <img src="${escapeHtml(product.image_url || '../imagens/bolsa3.png')}" alt="" loading="lazy">
      <div><h3>${escapeHtml(product.name)}</h3><p>${product.stock > 0 ? `${product.stock} em estoque` : '<span class="stock-low">Sem estoque</span>'} · ${escapeHtml(formatPrice(product.price))}${product.payment_terms ? ` · ${escapeHtml(product.payment_terms)}` : ''}<br>${product.is_published ? 'Na vitrine' : 'Oculto da vitrine'}</p></div>
      <div class="admin-actions"><button class="small-button" data-edit="${product.id}">Editar</button><button class="small-button delete" data-delete="${product.id}">Excluir</button></div>
    </article>`).join('') : '<p class="empty-inventory">Ainda não há produtos. Use o formulário para cadastrar a primeira peça.</p>';
  list.querySelectorAll('[data-edit]').forEach((button) => button.addEventListener('click', () => editProduct(data.find((item) => item.id === button.dataset.edit))));
  list.querySelectorAll('[data-delete]').forEach((button) => button.addEventListener('click', () => deleteProduct(data.find((item) => item.id === button.dataset.delete))));
}

function editProduct(product) {
  if (!product) return;
  const fields = productForm.elements;
  fields.id.value = product.id;
  fields.name.value = product.name;
  fields.description.value = product.description || '';
  fields.category.value = product.category || 'Bolsas';
  fields.price.value = product.price ?? '';
  fields.payment_terms.value = product.payment_terms || '';
  fields.stock.value = product.stock;
  fields.sort_order.value = product.sort_order;
  fields.is_published.checked = product.is_published;
  fields.image.value = '';
  $('#editor-title').textContent = 'Editar produto';
  $('#cancel-edit').hidden = false;
  $('#save-message').textContent = '';
  productForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function resetEditor() {
  productForm.reset();
  productForm.elements.id.value = '';
  productForm.elements.category.value = 'Bolsas';
  productForm.elements.stock.value = '1';
  productForm.elements.sort_order.value = '0';
  productForm.elements.is_published.checked = true;
  $('#editor-title').textContent = 'Novo produto';
  $('#cancel-edit').hidden = true;
  $('#save-message').textContent = '';
}

async function deleteProduct(product) {
  if (!product || !confirm(`Excluir “${product.name}” do catálogo?`)) return;
  const { error } = await supabase.from('products').delete().eq('id', product.id);
  if (error) alert(`Não foi possível excluir o produto: ${error.message}`);
  else { if (product.image_url) await removeStoredImage(product.image_url); await loadProducts(); }
}

async function removeStoredImage(url) {
  const marker = '/storage/v1/object/public/products/';
  const position = url.indexOf(marker);
  if (position >= 0) await supabase.storage.from('products').remove([decodeURIComponent(url.slice(position + marker.length))]);
}

function extensionFor(file) {
  return ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' })[file.type];
}

productForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = productForm.querySelector('button[type="submit"]');
  const message = $('#save-message');
  button.disabled = true;
  message.className = 'form-message';
  message.textContent = 'Salvando produto…';
  try {
    const fields = productForm.elements;
    const id = fields.id.value;
    const { data: existing } = id ? await supabase.from('products').select('image_url').eq('id', id).maybeSingle() : { data: null };
    let imageUrl = existing?.image_url || '';
    const file = fields.image.files[0];
    if (file) {
      const extension = extensionFor(file);
      if (!extension) throw new Error('Escolha uma imagem JPG, PNG ou WebP.');
      if (file.size > 5 * 1024 * 1024) throw new Error('A imagem precisa ter até 5 MB.');
      const path = `${currentUser.id}/${crypto.randomUUID()}.${extension}`;
      const { error: uploadError } = await supabase.storage.from('products').upload(path, file, { contentType: file.type, upsert: false });
      if (uploadError) throw uploadError;
      imageUrl = supabase.storage.from('products').getPublicUrl(path).data.publicUrl;
    }
    const rawPrice = fields.price.value.trim();
    const product = {
      name: fields.name.value.trim(), description: fields.description.value.trim(),
      category: fields.category.value.trim() || 'Bolsas',
      price: rawPrice === '' ? null : Number(rawPrice),
      payment_terms: fields.payment_terms.value.trim(),
      stock: Number(fields.stock.value), sort_order: Number(fields.sort_order.value) || 0,
      image_url: imageUrl, is_published: fields.is_published.checked
    };
    const query = id ? supabase.from('products').update(product).eq('id', id) : supabase.from('products').insert(product);
    const { error } = await query;
    if (error) throw error;
    if (file && existing?.image_url) await removeStoredImage(existing.image_url);
    resetEditor();
    message.textContent = 'Produto salvo. A vitrine já está atualizada.';
    await loadProducts();
    $('#save-message').textContent = 'Produto salvo. A vitrine já está atualizada.';
  } catch (error) {
    message.className = 'form-message error';
    message.textContent = error.message || 'Não foi possível salvar o produto.';
  } finally { button.disabled = false; }
});

$('#cancel-edit').addEventListener('click', resetEditor);
$('#logout-button').addEventListener('click', () => supabase.auth.signOut());
$('#denied-logout').addEventListener('click', () => supabase.auth.signOut());
loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = loginForm.querySelector('button[type="submit"]');
  const errorBox = $('#login-error');
  button.disabled = true;
  errorBox.textContent = '';
  const form = new FormData(loginForm);
  const { error } = await supabase.auth.signInWithPassword({ email: form.get('email'), password: form.get('password') });
  if (error) errorBox.textContent = 'Não foi possível entrar. Confira o e-mail e a senha.';
  button.disabled = false;
});

try {
  supabase = await getSupabase();
  if (!supabase) showOnly(setupMessage);
  else {
    const { data: { session } } = await supabase.auth.getSession();
    await renderSession(session);
    supabase.auth.onAuthStateChange((_event, nextSession) => { queueMicrotask(() => renderSession(nextSession)); });
  }
} catch (error) {
  showOnly(setupMessage);
  setupMessage.querySelector('p').textContent = `Não foi possível conectar ao Supabase. Confira a configuração do projeto e tente novamente. (${error.message})`;
}
