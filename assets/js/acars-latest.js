// The installer and release-note links also work without JavaScript.
(async () => {
    const repo = 'joshua-nicholls-bmv/British-Midland-ACARS-Releases';
    try {
        const response = await fetch('https://api.github.com/repos/' + repo + '/releases/latest', {
            cache: 'no-cache', credentials: 'omit', signal: AbortSignal.timeout(8000)
        });
        if (!response.ok) return;
        const release = await response.json();
        if (!release.tag_name || release.draft || release.prerelease) return;
        const version = 'Version ' + release.tag_name.replace(/^v/i, '');
        const date = new Date(release.published_at).toLocaleDateString('en-GB', {
            timeZone: 'Europe/London', day:'numeric', month:'long', year:'numeric'
        });
        const changes = (release.body || '').split(/\r?\n/)
            .map(line => line.replace(/^[#*•\s-]+/, '').replace(/[*_`]/g, '').trim())
            .filter(line => line && !/^British Midland Group ACARS|^Download |^https?:/i.test(line));
        document.querySelector('.acars-version').textContent = version + ' · Released ' + date;
        document.querySelector('#download-version').textContent = version + ' · Windows · ' + date;
        document.querySelector('a[href="#whats-new"]').textContent = 'New in ' + release.tag_name;
        document.querySelector('#whats-new h2').textContent = version;
        const excerpt = changes.slice(0,3).join(' ');
        if (excerpt) document.querySelector('#latest-summary').textContent =
            excerpt.length > 420 ? excerpt.slice(0,417) + '…' : excerpt;
        const list = document.querySelector('.acars-release-list');
        if (list.textContent.includes('· ' + release.tag_name + ' ')) return;
        const card = document.createElement('article');
        for (const [tag,text] of [['span',date+' · '+release.tag_name],['h3',version],['p',changes[0] || 'Latest ACARS update'],['a','Release notes']]) {
            const node = document.createElement(tag);
            node.textContent = text;
            if (tag === 'a') node.href = 'https://github.com/' + repo + '/releases/latest';
            card.append(node);
        }
        list.prepend(card);
    } catch {
        // Keep the generic latest-release links when GitHub is unavailable.
    }
})();
