import { getSupabase, escapeHtml, formatPrice, whatsappLink } from './supabase-client.js';

const seedProducts = [
  { name: 'Bolsa transversal estampada', category: 'Bolsa artesanal', description: 'Estampa colorida, alça transversal e acabamento artesanal.', image: '../imagens/bolsa1.png' },
  { name: 'Bolsa de ombro em tecido natural', category: 'Bolsa artesanal', description: 'Textura natural por fora, tecido estampado por dentro e alças de corrente.', image: '../imagens/bolsa2.png' },
  { name: 'Bolsa artesanal vinho e verde', category: 'Bolsa artesanal', description: 'Modelo em tons de vinho ou verde, com faixa contrastante.', image: '../imagens/bolsa3.png' },
  { name: 'Bolsa tote pied-de-poule', category: 'Bolsa tote', description: 'Bolsa ampla com estampa pied-de-poule e detalhes pretos.', image: '../imagens/bolsa-tote-pe-de-poule.jpeg' },
  { name: 'Bolsa rosa personalizada', category: 'Bolsa personalizada', description: 'Modelo rosa com alça de mão e alça transversal. A foto mostra uma peça personalizada; consulte cores, medidas e possibilidade de personalização.', image: '../imagens/bolsa-rosa-personalizada.jpeg' },
  { name: 'Porta-garrafa escuro', category: 'Acessório artesanal', description: 'Porta-garrafa com alça e detalhes metálicos. Consulte medidas e compatibilidade.', image: '../imagens/porta-garrafa-escuro.jpeg' },
  { name: 'Necessaires com estampa religiosa', category: 'Necessaires', description: 'Peças com estampa religiosa e fechamento em zíper. Consulte tamanhos e disponibilidade.', image: '../imagens/necessaires-estampa-religiosa.jpeg' },
  { name: 'Bolsa acolchoada bege', category: 'Bolsa de ombro', description: 'Modelo em tom bege, com acabamento acolchoado e alça transversal removível.', image: '../imagens/bolsa-acolchoada-bege.jpeg' },
  { name: 'Bolsas pretas texturizadas', category: 'Bolsas e acessórios', description: 'Modelos pretos com textura e detalhes metálicos. Consulte os formatos disponíveis.', image: '../imagens/bolsas-pretas-texturizadas.jpeg' },
  { name: 'Guirlanda natalina artesanal', category: 'Decoração artesanal', description: 'Guirlanda decorativa com laços, folhagens e enfeites natalinos.', image: '../imagens/guirlanda-natalina.jpeg' },
  { name: 'Coleção Cereja', category: 'Bolsas e necessaires', description: 'Conjunto coordenado com estampa de cerejas, apresentado em diferentes formatos.', image: '../imagens/colecao-cereja.jpeg' },
  { name: 'Bolsas compactas estampadas', category: 'Bolsas compactas', description: 'Modelos compactos em diferentes cores e texturas. Consulte as variações disponíveis.', image: '../imagens/bolsas-compactas-estampadas.jpeg' },
  { name: 'Bolsa caramelo com corrente', category: 'Bolsa de ombro', description: 'Bolsa em tom caramelo com alças e detalhes em corrente metálica.', image: '../imagens/bolsa-caramelo-corrente.jpeg' },
  { name: 'Bolsa cinza com alça estampada', category: 'Bolsa transversal', description: 'Modelo cinza com alça larga estampada e detalhe decorativo lateral.', image: '../imagens/bolsa-cinza-alca-estampada.jpeg' }
];

const list = document.querySelector('.shop-list');
if (list) {
  const renderProducts = (products) => {
    list.innerHTML = products.map((product, index) => {
      const images = product.image_urls?.length ? product.image_urls : [product.image || product.image_url || '../imagens/bolsa3.png'];
      const available = product.stock === undefined || product.stock > 0;
      const name = escapeHtml(product.name);
      const description = escapeHtml(product.description || 'Peça artesanal feita com carinho. Consulte detalhes com a artesã.');
      const category = escapeHtml(product.category || 'Peça artesanal');
      const price = product.price ?? null;
      return `<article class="shop-card">
        <div class="shop-gallery"><div class="shop-photo" data-product-index="${index}"><img class="gallery-main" src="${escapeHtml(images[0])}" alt="${name} — foto 1 de ${images.length}" loading="lazy"><span class="status ${available ? 'status-check' : 'status-unavailable'}">${available ? 'Consulte disponibilidade' : 'Indisponível no momento'}</span>${images.length > 1 ? `<button class="gallery-arrow gallery-prev" type="button" aria-label="Foto anterior">‹</button><button class="gallery-arrow gallery-next" type="button" aria-label="Próxima foto">›</button><span class="gallery-count">1 / ${images.length}</span><div class="gallery-thumbs">${images.map((url, photoIndex) => `<button type="button" class="gallery-thumb${photoIndex === 0 ? ' active' : ''}" data-photo-index="${photoIndex}" aria-label="Ver foto ${photoIndex + 1}"><img src="${escapeHtml(url)}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}</div></div>
        <div class="shop-details"><p class="item-label">${category} · ${String(index + 1).padStart(2, '0')}</p><h2>${name}</h2><p>${description}</p><p class="product-consult-note">Consulte medidas, cores e prazo de encomenda.</p><div class="shop-price">${price === null ? 'Preço sob consulta' : formatPrice(price)}</div>${product.payment_terms ? `<p class="payment-terms">${escapeHtml(product.payment_terms)}</p>` : ''}${available ? `<a class="shop-button" href="${whatsappLink(product.name)}" target="_blank" rel="noopener">Consultar no WhatsApp <span>↗</span></a>` : '<span class="shop-button disabled" aria-disabled="true">Indisponível</span>'}</div>
      </article>`;
    }).join('');
    list.querySelectorAll('.shop-photo[data-product-index]').forEach((gallery) => {
      const product = products[Number(gallery.dataset.productIndex)];
      const images = product.image_urls?.length ? product.image_urls : [product.image || product.image_url || '../imagens/bolsa3.png'];
      const mainImage = gallery.querySelector('.gallery-main');
      const counter = gallery.querySelector('.gallery-count');
      const thumbnails = [...gallery.querySelectorAll('.gallery-thumb')];
      let current = 0;
      const showImage = (nextIndex) => {
        current = (nextIndex + images.length) % images.length;
        mainImage.src = images[current];
        mainImage.alt = `${product.name} — foto ${current + 1} de ${images.length}`;
        if (counter) counter.textContent = `${current + 1} / ${images.length}`;
        thumbnails.forEach((thumb, thumbIndex) => {
          thumb.classList.toggle('active', thumbIndex === current);
          thumb.setAttribute('aria-pressed', String(thumbIndex === current));
        });
      };
      gallery.querySelector('.gallery-prev')?.addEventListener('click', () => showImage(current - 1));
      gallery.querySelector('.gallery-next')?.addEventListener('click', () => showImage(current + 1));
      thumbnails.forEach((thumb) => thumb.addEventListener('click', () => showImage(Number(thumb.dataset.photoIndex))));
    });
  };

  renderProducts(seedProducts);
  try {
    const supabase = await getSupabase();
    if (supabase) {
      const { data, error } = await supabase.from('products')
        .select('id,name,description,category,price,payment_terms,stock,image_url,image_urls,is_published,sort_order')
        .eq('is_published', true)
        .order('sort_order', { ascending: true }).order('created_at', { ascending: false });
      if (error) throw error;
      if (data?.length) renderProducts(data);
    }
  } catch (error) {
    console.error('Não foi possível atualizar o catálogo; exibindo a vitrine pública.', error);
  }
}
