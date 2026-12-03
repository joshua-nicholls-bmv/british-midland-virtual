'use strict';
const filters = document.querySelector('.route-filters');
const sections = [...document.querySelectorAll('[data-operation]')];
const status = document.querySelector('#route-results');
function filterRoutes() {
    const words = filters.elements.q.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const base = filters.elements.base.value;
    const operation = filters.elements.operation.value;
    let total = 0;
    for (const section of sections) {
        let count = 0;
        for (const row of section.querySelectorAll('tbody tr')) {
            const haystack = [...row.cells].map(cell => cell.innerText || cell.textContent).join(' ').toLowerCase();
            row.hidden = Boolean((base && base !== row.dataset.base) ||
                (operation && operation !== section.dataset.operation) ||
                !words.every(word => haystack.includes(word)));
            if (!row.hidden) count++;
        }
        section.hidden = count === 0;
        section.querySelector('[data-count]').textContent = count;
        total += count;
    }
    status.textContent = total ? `${total} route ${total === 1 ? 'pair' : 'pairs'} shown.` : 'No routes match. Try another search or clear the filters.';
}
filters.hidden = false;
status.hidden = false;
filters.addEventListener('submit', event => event.preventDefault());
filters.addEventListener('input', filterRoutes);
filters.addEventListener('change', filterRoutes);
filters.addEventListener('reset', () => requestAnimationFrame(filterRoutes));
for (const link of document.querySelectorAll('.route-shortcuts a')) {
    link.addEventListener('click', () => {
        filters.reset();
        filterRoutes();
    });
}
filterRoutes();
