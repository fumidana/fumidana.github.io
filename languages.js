const languages = document.querySelector(".languages");
document.addEventListener("click", event => {
    if (!languages.contains(event.target)) languages.open = false;
});
document.addEventListener("keydown", event => {
    if (languages.open && event.key === "Escape") {
        languages.open = false;
        languages.querySelector("summary").focus();
    }
});
languages.addEventListener("toggle", () => {
    const section = document.querySelector("#book .leaf[data-title]");
    if (!languages.open || !section) return;
    const leaves = Array.from(document.querySelectorAll("#book .leaf"));
    const selected = leaves.find(leaf => Math.abs(leaf.getBoundingClientRect().left -
        leaf.parentNode.getBoundingClientRect().left) < 2);
    for (const link of languages.querySelectorAll("a")) {
        link.hash = selected && selected !== section ? selected.id : "";
    }
});
