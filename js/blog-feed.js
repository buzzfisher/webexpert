// Сборка лент блога из window.BLOG_ITEMS (js/blog-data.js).
// Страница-лента: <div id="blogFeed" data-depth="1|2" data-filter="all|article|post">
(function () {
    const feed = document.getElementById('blogFeed');
    if (!feed || !Array.isArray(window.BLOG_ITEMS)) {
        return;
    }

    const TYPE_LABELS = {
        article: 'Статья',
        post: 'Пост',
        book: 'Книга',
        guide: 'Справочник',
    };

    const depth = Number(feed.dataset.depth || 1);
    const prefix = '../'.repeat(depth);
    const filter = feed.dataset.filter || 'all';

    const items = window.BLOG_ITEMS
        .filter((item) => filter === 'all' || item.type === filter)
        .slice()
        .sort((a, b) => (a.date < b.date ? 1 : -1));

    feed.innerHTML = '';

    if (!items.length) {
        const empty = document.createElement('p');
        empty.textContent = 'Материалы появятся здесь совсем скоро.';
        empty.style.color = 'var(--color-muted)';
        feed.appendChild(empty);
        return;
    }

    items.forEach((item) => {
        const card = document.createElement('article');
        card.className = 'blog-card';

        if (item.image) {
            card.classList.add('blog-card--photo');
            const thumb = document.createElement('img');
            thumb.className = 'blog-card__bg';
            thumb.src = prefix + item.image;
            thumb.alt = item.title;
            thumb.loading = 'lazy';
            card.appendChild(thumb);
        }

        const meta = document.createElement('div');
        meta.className = 'blog-card__meta';

        const type = document.createElement('span');
        type.className = 'blog-card__type';
        type.textContent = TYPE_LABELS[item.type] || item.type;

        const date = document.createElement('span');
        date.className = 'blog-card__date';
        date.textContent = item.dateLabel || '';

        meta.append(type, date);

        const title = document.createElement('h2');
        title.className = 'blog-card__title';

        const link = document.createElement('a');
        link.href = prefix + item.url;
        link.textContent = item.title;

        title.appendChild(link);

        card.append(meta, title);

        if (item.excerpt) {
            const excerpt = document.createElement('p');
            excerpt.className = 'blog-card__excerpt';
            excerpt.textContent = item.excerpt;
            card.appendChild(excerpt);
        }

        feed.appendChild(card);
    });
})();
