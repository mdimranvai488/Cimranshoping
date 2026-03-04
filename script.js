let products = JSON.parse(localStorage.getItem("products")) || [
{id:1,name:"Headphone",category:"Electronics",price:120,image:"https://images.unsplash.com/photo-1518441902110-8f6a6b6e9e0c"},
{id:2,name:"Smart Watch",category:"Accessories",price:150,image:"https://images.unsplash.com/photo-1516574187841-cb9cc2ca948b"},
{id:3,name:"Gaming Mouse",category:"Accessories",price:60,image:"https://images.unsplash.com/photo-1587202372775-e229f172b9d7"},
{id:4,name:"Laptop",category:"Electronics",price:900,image:"https://images.unsplash.com/photo-1517336714731-489689fd1ca8"}
];

let cart = JSON.parse(localStorage.getItem("cart")) || [];
let wish = JSON.parse(localStorage.getItem("wish")) || [];
let orders = JSON.parse(localStorage.getItem("orders")) || [];

// Cart + Wishlist Counts
const cartCount = document.getElementById("cartCount");
const wishCount = document.getElementById("wishCount");
if(cartCount) cartCount.innerText = cart.length;
if(wishCount) wishCount.innerText = wish.length;

// Products Load
function loadProducts(list){
    const container = document.getElementById("products");
    if(!container) return;
    container.innerHTML="";
    list.forEach(p=>{
        container.innerHTML+=`
        <div class="card">
            <img src="${p.image}">
            <div class="card-content">
            <h3>${p.name}</h3>
            <p class="price">$${p.price}</p>
            <button onclick="addToCart(${p.id})">Add To Cart</button>
            <button onclick="addWish(${p.id})">Wishlist ❤️</button>
            </div>
        </div>`;
    });
}

// Add To Cart / Wishlist
function addToCart(id){
    cart.push(products.find(p=>p.id===id));
    localStorage.setItem("cart",JSON.stringify(cart));
    updateCounts();
    alert("Added to Cart!");
}
function addWish(id){
    wish.push(products.find(p=>p.id===id));
    localStorage.setItem("wish",JSON.stringify(wish));
    updateCounts();
    alert("Added to Wishlist!");
}

function updateCounts(){
    if(cartCount) cartCount.innerText = cart.length;
    if(wishCount) wishCount.innerText = wish.length;
}

// Search
const searchInput = document.getElementById("search");
if(searchInput){
    searchInput.addEventListener("keyup",function(){
        let val = this.value.toLowerCase();
        loadProducts(products.filter(p=>p.name.toLowerCase().includes(val)));
    });
}

// Dark Mode Toggle
function toggleDark(){document.body.classList.toggle("dark");}

// Category Filter
function filterCategory(cat){
    if(cat==="all") loadProducts(products);
    else loadProducts(products.filter(p=>p.category===cat));
}

// Checkout Payment
function payNow(){
    const card = document.getElementById("card").value;
    const name = document.getElementById("name").value;
    const cvv = document.getElementById("cvv").value;
    if(!card || !name || !cvv){alert("Please fill all fields!"); return;}
    let total = cart.reduce((acc,i)=>acc+i.price,0);
    orders.push({items:cart,total:total,date:new Date().toLocaleString()});
    localStorage.setItem("orders",JSON.stringify(orders));
    localStorage.removeItem("cart");
    window.location="success.html";
}

// Checkout Page Display
const checkoutItems = document.getElementById("checkoutItems");
const checkoutTotal = document.getElementById("checkoutTotal");
if(checkoutItems){
    let total = 0;
    cart.forEach(item=>{
        total += item.price;
        checkoutItems.innerHTML+=`<p>${item.name} - $${item.price}</p>`;
    });
    if(checkoutTotal) checkoutTotal.innerText = "Total: $"+total;
}

// Success Page Receipt
const receiptItems = document.getElementById("receiptItems");
const receiptTotal = document.getElementById("receiptTotal");
if(receiptItems){
    let total = 0;
    orders[orders.length-1].items.forEach(item=>{
        total += item.price;
        receiptItems.innerHTML+=`<p>${item.name} - $${item.price}</p>`;
    });
    if(receiptTotal) receiptTotal.innerText = "Total Paid: $"+total;
}

// Admin Dashboard Stats
const totalOrdersEl = document.getElementById("totalOrders");
const totalRevenueEl = document.getElementById("totalRevenue");
const ctx = document.getElementById('salesChart')?.getContext('2d');
let salesChart;

function updateStats(filteredOrders){
    orders = filteredOrders || JSON.parse(localStorage.getItem("orders")) || [];
    let totalOrders = orders.length;
    let totalRevenue = orders.reduce((acc,o)=>acc+o.total,0);
    if(totalOrdersEl) totalOrdersEl.innerText = totalOrders;
    if(totalRevenueEl) totalRevenueEl.innerText = totalRevenue;

    // Category-wise Revenue
    let categories = {};
    orders.forEach(o=>{
        o.items.forEach(item=>{
            categories[item.category] = (categories[item.category] || 0) + item.price;
        });
    });

    if(salesChart) salesChart.destroy();
    if(ctx){
        salesChart = new Chart(ctx,{
            type:'bar',
            data:{
                labels:Object.keys(categories),
                datasets:[{
                    label:'Revenue $',
                    data:Object.values(categories),
                    backgroundColor:['rgba(230,57,70,0.7)','rgba(29,53,87,0.7)'],
                    borderColor:['rgba(230,57,70,1)','rgba(29,53,87,1)'],
                    borderWidth:1
                }]
            },
            options:{responsive:true,plugins:{legend:{display:true}},animation:{duration:1000}}
        });
    }
}

// Filter Orders by Date in Admin
function filterOrders(){
    let start = document.getElementById("startDate").value;
    let end = document.getElementById("endDate").value;
    if(!start || !end) return updateStats();
    let filtered = orders.filter(o=>{
        let date = new Date(o.date);
        return date >= new Date(start) && date <= new Date(end);
    });
    updateStats(filtered);
}

// Initial Load
updateCounts();
loadProducts(products);
updateStats();