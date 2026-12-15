const book = document.querySelector("#book");
const pages = Array.from(book.querySelectorAll(".leaf"));
const next = document.querySelector("#next-page");
const previous = document.querySelector("#previous-page");
const title = document.querySelector("#page-title");
const direction = getComputedStyle(book).direction === "rtl" ? -1 : 1;
let current = -1;
let pageWidth = book.clientWidth;
let wheelAxis;
let wheelTimer;

function updatePage() {
    if (!pageWidth || book.clientWidth !== pageWidth) return;
    const index = Math.max(0, Math.min(pages.length - 1, Math.round(direction * book.scrollLeft / pageWidth)));
    if (current === index) return;

    current = index;
    if (index > 0) next.classList.add("has-turned");
    title.textContent = pages[index].dataset.title;
    next.hidden = index === pages.length - 1;
    previous.hidden = index === 0;
    if (!next.hidden) next.href = `#${pages[index + 1].id}`;
    if (!previous.hidden) previous.href = `#${pages[index - 1].id}`;
}

function turnPage(offset) {
    const page = pages[current + offset];
    if (page) book.scrollTo({ left: page.offsetLeft - pages[0].offsetLeft });
}

function followPageLink(event, offset) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

    event.preventDefault();
    turnPage(offset);
}

function showLinkedPage() {
    const index = pages.findIndex(page => `#${page.id}` === location.hash);
    if (index >= 0) book.scrollTo({ left: direction * index * pageWidth, behavior: "instant" });
    updatePage();
}

next.addEventListener("click", event => followPageLink(event, 1));
previous.addEventListener("click", event => followPageLink(event, -1));
book.addEventListener("scroll", updatePage, { passive: true });
new ResizeObserver(() => {
    const width = book.clientWidth;
    if (!width || width === pageWidth) return;

    pageWidth = width;
    if (current >= 0) book.scrollTo({ left: direction * current * pageWidth, behavior: "instant" });
    updatePage();
}).observe(book);
window.addEventListener("hashchange", showLinkedPage);
showLinkedPage();

book.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

    event.preventDefault();
    turnPage(event.key === "ArrowRight" ? direction : -direction);
});

book.addEventListener("wheel", event => {
    if (event.ctrlKey || event.shiftKey || (!event.deltaX && !event.deltaY)) return;

    const startsGesture = !wheelAxis;
    if (startsGesture) {
        wheelAxis = Math.abs(event.deltaY) > Math.abs(event.deltaX) ? "vertical" : "horizontal";
    }
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => { wheelAxis = undefined; }, 130);

    if (wheelAxis !== "vertical") return;
    const leaf = pages[current];
    if (leaf && getComputedStyle(leaf).overflowY === "auto" &&
        (event.deltaY > 0 ? leaf.scrollHeight - leaf.clientHeight - leaf.scrollTop > 1 : leaf.scrollTop > 0)) return;
    event.preventDefault();
    if (startsGesture) turnPage(event.deltaY > 0 ? 1 : -1);
}, { passive: false });
