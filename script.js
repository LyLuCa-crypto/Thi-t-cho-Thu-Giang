// ======= Dữ liệu sản phẩm mẫu =======
const products = [
  { id: 1, title: "Giả cầy thu giang", price: 3600, img: "https://via.placeholder.com/400x300?text=Giacaythugiang" },
  { id: 2, title: "Thu Giang chiên bơ tỏi", price: 36000000 img: "https://via.placeholder.com/400x300?text=thugiangchienbotoi" },
  { id: 3, title: "Thu Giang hấp tỏi", price: 360000, img: "https://via.placeholder.com/400x300?text=thugianghaptoi" },
  { id: 4, title: "Bún Thu Giang tái", price: 3600000, img: "https://via.placeholder.com/400x300?text=bunthugiangtai" },
  { id: 5, title: "Thu Giang gác bếp", price: 3600000000, img: "https://via.placeholder.com/400x300?text=thugianggacbep" }
];
 
// ======= Helpers =======
const $ = sel => document.querySelector(sel);
const formatVND = n => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "đ";

// ======= Local Storage Cart =======
const CART_KEY = "MQmart_cart_v1";
const ORDERS_KEY = "MQmart_orders_v1";

function loadCart(){
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch { return []; }
}
function saveCart(cart){ localStorage.setItem(CART_KEY, JSON.stringify(cart)); updateCartCount(); }
function clearCart(){ localStorage.removeItem(CART_KEY); updateCartCount(); }

// update cart count in header
function updateCartCount(){
  const c = loadCart().reduce((s,i)=>s+i.qty,0);
  $("#cartCount").textContent = c;
}

// ======= Render products =======
function renderProducts(list){
  const root = $("#products");
  root.innerHTML = "";
  list.forEach(p=>{
    const div = document.createElement("div");
    div.className = "product";
    div.innerHTML = `
      <img src="${p.img}" alt="${p.title}">
      <h3>${p.title}</h3>
      <div class="price">${formatVND(p.price)}</div>
      <div style="display:flex;gap:8px;">
        <button class="btn primary" data-add="${p.id}">Mua ngay</button>
        <button class="btn" data-view="${p.id}">Xem</button>
      </div>
    `;
    root.appendChild(div);
  });
}

// ======= Add to cart =======
function addToCart(productId){
  const prod = products.find(p=>p.id===productId);
  if(!prod) return;
  const cart = loadCart();
  const found = cart.find(i=>i.id===productId);
  if(found) found.qty++;
  else cart.push({ id: prod.id, title: prod.title, price: prod.price, img: prod.img, qty: 1 });
  saveCart(cart);
}

// ======= Render cart modal =======
function renderCart(){
  const itemsEl = $("#cartItems");
  const cart = loadCart();
  if(cart.length===0){
    itemsEl.innerHTML = "<div style='padding:18px;text-align:center;color:var(--muted)'>Giỏ hàng rỗng</div>";
    $("#cartTotal").textContent = formatVND(0);
    return;
  }
  itemsEl.innerHTML = "";
  let total = 0;
  cart.forEach(item=>{
    total += item.price * item.qty;
    const div = document.createElement("div");
    div.className = "cart-item";
    div.innerHTML = `
      <img src="${item.img}" alt="">
      <div style="flex:1">
        <div style="font-weight:600">${item.title}</div>
        <div style="color:var(--muted);font-size:13px">${formatVND(item.price)} x ${item.qty}</div>
      </div>
      <div style="text-align:right">
        <div class="qty">
          <button data-dec="${item.id}">-</button>
          <div style="min-width:20px;text-align:center">${item.qty}</div>
          <button data-inc="${item.id}">+</button>
        </div>
        <div style="margin-top:8px">
          <button class="btn" data-remove="${item.id}">Xóa</button>
        </div>
      </div>
    `;
    itemsEl.appendChild(div);
  });
  $("#cartTotal").textContent = formatVND(total);
}

// ======= Cart actions =======
document.addEventListener("click", e=>{
  const addId = e.target.dataset.add;
  if(addId){ addToCart(+addId); renderCart(); return; }

  const viewId = e.target.dataset.view;
  if(viewId){ alert("Xem chi tiết: " + viewId + "\n(Tạm chưa có trang chi tiết trong bản demo)"); return; }

  const inc = e.target.dataset.inc;
  if(inc){
    const cart = loadCart();
    const it = cart.find(i=>i.id===+inc);
    if(it){ it.qty++; saveCart(cart); renderCart(); }
    return;
  }
  const dec = e.target.dataset.dec;
  if(dec){
    const cart = loadCart();
    const it = cart.find(i=>i.id===+dec);
    if(it){
      it.qty--; if(it.qty<=0) cart.splice(cart.indexOf(it),1);
      saveCart(cart); renderCart();
    }
    return;
  }
  const rem = e.target.dataset.remove;
  if(rem){
    const cart = loadCart().filter(i=>i.id !== +rem);
    saveCart(cart); renderCart();
    return;
  }
});

// ======= UI: open/close cart & checkout =======
const cartModal = $("#cartModal");
const checkoutModal = $("#checkoutModal");
$("#openCartBtn").addEventListener("click", ()=>{ renderCart(); cartModal.classList.remove("hidden"); });
$("#closeCartBtn").addEventListener("click", ()=>cartModal.classList.add("hidden"));
$("#checkoutBtn").addEventListener("click", ()=>{
  cartModal.classList.add("hidden");
  checkoutModal.classList.remove("hidden");
});
$("#closeCheckoutBtn").addEventListener("click", ()=>checkoutModal.classList.add("hidden"));

// ======= Checkout (mô phỏng) =======
$("#checkoutForm").addEventListener("submit", e=>{
  e.preventDefault();
  const form = e.target;
  const data = {
    name: form.name.value.trim(),
    phone: form.phone.value.trim(),
    address: form.address.value.trim(),
    items: loadCart(),
    total: loadCart().reduce((s,i)=>s+i.price*i.qty,0),
    date: new Date().toISOString()
  };
  // lưu đơn vào localStorage (mô phỏng)
  const orders = JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]");
  orders.push(data);
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  clearCart();
  checkoutModal.classList.add("hidden");
  showToast("Đã tạo đơn hàng thành công!");
});

// ======= Search =======
$("#searchInput").addEventListener("input", e=>{
  const q = e.target.value.trim().toLowerCase();
  const filtered = products.filter(p => p.title.toLowerCase().includes(q));
  renderProducts(filtered);
});

// simple toast
function showToast(msg){
  const t = $("#orderSuccess");
  t.textContent = msg;
  t.classList.remove("hidden");
  setTimeout(()=>t.classList.add("hidden"), 3000);
}

// ======= Init =======
renderProducts(products);
updateCartCount();
