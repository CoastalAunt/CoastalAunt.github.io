const grid = document.querySelector('#products');
const dialog = document.querySelector('#product-dialog');
const filters = document.querySelectorAll('.filters button');
const categories = Object.fromEntries([...filters].map(button => [button.dataset.category, button.textContent.trim()]));
const empty = document.querySelector('#catalog-empty');
const mainPhoto = document.querySelector('#product-photo');
const gallery = document.querySelector('#product-gallery');
const variantField = document.querySelector('#product-variant');
const variantSelect = document.querySelector('#product-option');
const dialogPrice = document.querySelector('#product-price');

function formatPrice(price) {
  return price == null ? 'Цена по запросу' : price + ' BYN';
}

function cardPrice(product) {
  if (!product.variants) return formatPrice(product.price);
  const prices = Object.values(product.variants).filter(price => price != null);
  if (!prices.length) return formatPrice(null);
  const min = Math.min(...prices);
  return min === Math.max(...prices) ? formatPrice(min) : 'от ' + formatPrice(min);
}

function showProduct(product) {
  mainPhoto.src = product.photos[0];
  mainPhoto.alt = product.title;
  gallery.replaceChildren();
  gallery.hidden = product.photos.length < 2;
  if (!gallery.hidden) {
    for (const [index, src] of product.photos.entries()) {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', 'Фото ' + (index + 1));
      button.setAttribute('aria-pressed', String(index === 0));
      const thumbnail = document.createElement('img');
      thumbnail.src = src;
      thumbnail.alt = '';
      button.append(thumbnail);
      button.addEventListener('click', () => {
        mainPhoto.src = src;
        for (const control of gallery.children) {
          control.setAttribute('aria-pressed', String(control === button));
        }
      });
      gallery.append(button);
    }
  }

  document.querySelector('#product-category').textContent = categories[product.category];
  document.querySelector('#product-title').textContent = product.title;
  document.querySelector('#product-description').textContent = product.description;
  variantSelect.replaceChildren();
  variantField.hidden = !product.variants;
  if (product.variants) {
    for (const [label, price] of Object.entries(product.variants)) {
      variantSelect.add(new Option(label + ' — ' + formatPrice(price), label));
    }
    const updatePrice = () => {
      dialogPrice.textContent = formatPrice(product.variants[variantSelect.value]);
    };
    variantSelect.onchange = updatePrice;
    updatePrice();
  } else {
    variantSelect.onchange = null;
    dialogPrice.textContent = formatPrice(product.price);
  }
  dialog.showModal();
}

function render(category) {
  for (const button of filters) {
    button.setAttribute('aria-pressed', String(button.dataset.category === category));
  }
  const visible = products.filter(item => category === 'all' || item.category === category);
  empty.hidden = visible.length > 0;
  grid.replaceChildren();
  for (const product of visible) {
    const card = document.createElement('article');
    card.className = 'product';
    card.innerHTML = `<button class="product-photo" type="button"><img width="500" height="500" loading="lazy"></button>
      <div class="product-text"><p class="product-category"></p><h3></h3><p class="description"></p>
      <div class="product-bottom"><p class="price"></p>
      <button class="product-more" type="button"><span aria-hidden="true">↗</span></button></div></div>`;
    const photo = card.querySelector('img');
    photo.src = product.photos[0];
    photo.alt = product.title;
    for (const button of card.querySelectorAll('button')) {
      button.setAttribute('aria-label', 'Подробнее: ' + product.title);
      button.addEventListener('click', () => showProduct(product));
    }
    card.querySelector('.product-category').textContent = categories[product.category];
    card.querySelector('h3').textContent = product.title;
    card.querySelector('.description').textContent = product.description;
    card.querySelector('.price').textContent = cardPrice(product);
    grid.append(card);
  }
}

for (const control of document.querySelectorAll('[data-category]')) {
  control.addEventListener('click', () => render(control.dataset.category));
}
dialog.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
render('all');
