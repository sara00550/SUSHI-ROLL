// ---------- Cart count (shared across pages) ----------
let cartCount = 0;
function bumpCart(){
    cartCount++;
    document.querySelectorAll(".cart-count").forEach(el => el.textContent = cartCount);
}

// ---------- Menu data ----------
const dishes = [
    { id:1,  name:"aburi salmon nigiri",     img:"https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=500", kcal:126, price:4.50,  temp:"cold", diet:[],              allergens:["fish"] },
    { id:2,  name:"chicken katsu curry",     img:"https://images.unsplash.com/photo-1626804475297-411da1d4d0f1?w=500", kcal:610, price:11.00, temp:"hot",  diet:[],              allergens:["gluten","eggs"] },
    { id:3,  name:"vegetable gyoza",         img:"https://images.unsplash.com/photo-1496116218417-1a781b1c416c?w=500", kcal:139, price:6.50,  temp:"hot",  diet:["veg","vegan"], allergens:["gluten","soya"] },
    { id:4,  name:"spicy tuna roll",         img:"https://images.unsplash.com/photo-1553621042-f6e147245754?w=500", kcal:188, price:6.50,  temp:"cold", diet:[],              allergens:["fish","sesame"] },
    { id:5,  name:"classic edamame",         img:"https://images.unsplash.com/photo-1622542796254-5b9c46ab0d2f?w=500", kcal:129, price:4.50,  temp:"hot",  diet:["veg","vegan"], allergens:["soya"] },
    { id:6,  name:"dragon roll",             img:"https://images.unsplash.com/photo-1580822184713-fc5400e7fe10?w=500", kcal:320, price:8.50,  temp:"cold", diet:[],              allergens:["shellfish","sesame"] },
    { id:7,  name:"miso soup",               img:"https://images.unsplash.com/photo-1607301405390-d831c242f59b?w=500", kcal:53,  price:4.50,  temp:"hot",  diet:["veg","vegan"], allergens:["soya"] },
    { id:8,  name:"prawn tempura roll",      img:"https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=500", kcal:290, price:8.50,  temp:"hot",  diet:[],              allergens:["shellfish","gluten"] },
    { id:9,  name:"tuna sashimi",            img:"https://images.unsplash.com/photo-1544025162-d76694265947?w=500", kcal:88,  price:8.50,  temp:"cold", diet:[],              allergens:["fish"] },
    { id:10, name:"teriyaki salmon",         img:"https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=500", kcal:410, price:11.00, temp:"hot",  diet:[],              allergens:["fish","soya","gluten"] },
    { id:11, name:"pickled cucumber maki",   img:"https://images.unsplash.com/photo-1553621042-f6e147245754?w=500", kcal:96,  price:4.50,  temp:"cold", diet:["veg","vegan"], allergens:["sesame"] },
    { id:12, name:"soft shell crab roll",    img:"https://images.unsplash.com/photo-1617196034183-421b4917c92d?w=500", kcal:340, price:11.00, temp:"hot",  diet:[],              allergens:["shellfish","gluten"] },
    { id:13, name:"apple pie gyoza",         img:"https://images.unsplash.com/photo-1541599468348-e96984315921?w=500", kcal:162, price:6.50,  temp:"hot",  diet:["veg"],         allergens:["gluten","eggs"] },
    { id:14, name:"seaweed salad",           img:"https://images.unsplash.com/photo-1512058564366-18510be2db19?w=500", kcal:171, price:4.50,  temp:"cold", diet:["veg","vegan"], allergens:["sesame"] },
    { id:15, name:"black cod nigiri",        img:"https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=500", kcal:198, price:8.50,  temp:"cold", diet:[],              allergens:["fish","soya"] },
    { id:16, name:"korean bbq chicken roll", img:"https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=500", kcal:178, price:6.50,  temp:"cold", diet:[],              allergens:["gluten","sesame"] },
];

const chefPicks = [1,4,6,10,13,15]; // ids featured as "chef's picks" sort order

// Does a dish's kcal fall inside a "min-max" or "min+" range string?
function inCalorieRange(kcal, range){
    if(range.endsWith("+")) return kcal >= parseInt(range);
    const [min, max] = range.split("-").map(Number);
    return kcal >= min && kcal <= max;
}

// ---------- DOM ----------
const grid = document.getElementById("menuGrid");
const resultsCount = document.getElementById("resultsCount");
const noResults = document.getElementById("noResults");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const filtersPanel = document.getElementById("menuFilters");
const filtersOpen = document.getElementById("filtersOpen");
const filtersClose = document.getElementById("filtersClose");
const clearFiltersBtn = document.getElementById("clearFilters");

if(grid){
    render();

    searchInput.addEventListener("input", render);
    sortSelect.addEventListener("change", render);
    document.querySelectorAll(".filter-check input").forEach(cb => cb.addEventListener("change", render));

    clearFiltersBtn.addEventListener("click", () => {
        document.querySelectorAll(".filter-check input").forEach(cb => cb.checked = false);
        searchInput.value = "";
        render();
    });

    filtersOpen.addEventListener("click", () => filtersPanel.classList.add("open"));
    filtersClose.addEventListener("click", () => filtersPanel.classList.remove("open"));
}

function getChecked(name){
    return [...document.querySelectorAll(`input[name="${name}"]:checked`)].map(el => el.value);
}

function render(){
    const query = searchInput.value.trim().toLowerCase();
    const dietFilters = getChecked("diet");
    const tempFilters = getChecked("temp");
    const calFilters = getChecked("cal");
    const allergenFilters = getChecked("allergen");

    let list = dishes.filter(d => {
        if(query && !d.name.includes(query)) return false;
        if(dietFilters.length && !dietFilters.every(f => d.diet.includes(f))) return false;
        if(tempFilters.length && !tempFilters.includes(d.temp)) return false;
        if(calFilters.length && !calFilters.some(r => inCalorieRange(d.kcal, r))) return false;
        if(allergenFilters.length && allergenFilters.some(a => d.allergens.includes(a))) return false;
        return true;
    });

    switch(sortSelect.value){
        case "az": list.sort((a,b) => a.name.localeCompare(b.name)); break;
        case "za": list.sort((a,b) => b.name.localeCompare(a.name)); break;
        case "low": list.sort((a,b) => a.kcal - b.kcal); break;
        case "high": list.sort((a,b) => b.kcal - a.kcal); break;
        default:
            list.sort((a,b) => {
                const aPick = chefPicks.includes(a.id) ? 0 : 1;
                const bPick = chefPicks.includes(b.id) ? 0 : 1;
                if(aPick !== bPick) return aPick - bPick;
                return a.name.localeCompare(b.name);
            });
    }

    grid.innerHTML = list.map(cardHTML).join("");
    resultsCount.textContent = `${list.length} of ${dishes.length} dishes`;
    noResults.hidden = list.length !== 0;

    grid.querySelectorAll(".dish-card__add").forEach(btn => {
        btn.addEventListener("click", bumpCart);
    });
}

function cardHTML(d){
    const tags = [];
    if(d.diet.includes("vegan")) tags.push("<i class='bx bx-leaf' title='Plant-based'></i>");
    else if(d.diet.includes("veg")) tags.push("<i class='bx bx-leaf' title='Vegetarian'></i>");
    if(d.temp === "hot") tags.push("<i class='bx bxs-hot' title='Served hot'></i>");

    return `
        <article class="dish-card">
            <div class="dish-card__img">
                <img src="${d.img}" alt="${d.name}" loading="lazy">
            </div>
            <div class="dish-card__body">
                <div class="dish-card__top">
                    <h3 class="dish-card__name">${d.name}</h3>
                    <div class="dish-card__tags">${tags.join("")}</div>
                </div>
                <p class="dish-card__meta">${d.kcal} kcal</p>
                <div class="dish-card__bottom">
                    <span class="dish-card__price">£${d.price.toFixed(2)}</span>
                    <button class="dish-card__add" aria-label="Add ${d.name} to bag"><i class='bx bx-plus'></i></button>
                </div>
            </div>
        </article>
    `;

const categoryLinks = document.querySelectorAll(".category-link");
const categorySections = document.querySelectorAll(".menu-category");

if(categoryLinks.length && categorySections.length){

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if(!entry.isIntersecting) return;

            const id = entry.target.getAttribute("id");
            categoryLinks.forEach(link => {
                link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
            });
        });
    }, {
        rootMargin: "-160px 0px -70% 0px" // triggers once a section is near the top, under the sticky nav
    });

    categorySections.forEach(section => observer.observe(section));
}
// ---------- Active category highlight ----------
// As the person scrolls, highlight whichever category link matches
// the section currently in view.

const categoryLinks = document.querySelectorAll(".category-link");
const categorySections = document.querySelectorAll(".menu-category");

if(categoryLinks.length && categorySections.length){

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if(!entry.isIntersecting) return;

            const id = entry.target.getAttribute("id");
            categoryLinks.forEach(link => {
                link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
            });
        });
    }, {
        rootMargin: "-160px 0px -70% 0px" // triggers once a section is near the top, under the sticky nav
    });

    categorySections.forEach(section => observer.observe(section));
}

// ---------- Contact form ----------

const contactForm = document.getElementById("contactForm");
const formNote = document.getElementById("formNote");

if(contactForm){
    contactForm.addEventListener("submit", (e) => {
        e.preventDefault();
        formNote.hidden = false;
        contactForm.reset();
    });
}
}