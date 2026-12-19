
async function loadPosts() {
    postsContainer.textContent = 'جاري تحميل المنشورات...';

    const { data: posts, error } = await supabase
        .from('posts')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        console.error(error);
        postsContainer.textContent = 'تعذر تحميل المنشورات.';
        return;
    }

    const { data: likes, error: likesError } = await supabase
        .from('likes')
        .select('post_id, user_id');

    if (likesError) {
        console.error(likesError);
        postsContainer.textContent = 'تعذر تحميل الإعجابات.';
        return;
    }

    postsContainer.innerHTML = '';

    if (posts.length === 0) {
        postsContainer.textContent = 'لسه مفيش منشورات.';
        return;
    }

    posts.forEach(post => {
        const article = document.createElement('article');
        article.className = 'post';

        const content = document.createElement('p');
        content.textContent = post.content;

        const date = document.createElement('small');
        date.textContent = post.created_at
            ? new Date(post.created_at).toLocaleString('ar-EG')
            : '';

        const postLikes = likes.filter(
            like => String(like.post_id) === String(post.id)
        );

        const liked = currentUser && postLikes.some(
            like => like.user_id === currentUser.id
        );

        const likeButton = document.createElement('button');
        likeButton.type = 'button';
        likeButton.className = 'like-btn';

        if (liked) {
            likeButton.classList.add('liked');
        }

        function updateLikeButton() {
            likeButton.textContent =
                `${liked ? '❤️' : '🤍'} إعجاب (${postLikes.length})`;
        }

        updateLikeButton();

        likeButton.addEventListener('click', async () => {
            if (!currentUser) {
                alert('سجّل الدخول أولاً للإعجاب.');
                loginModal.hidden = false;
                return;
            }

            likeButton.disabled = true;

            try {
                if (liked) {
                    const { error } = await supabase
                        .from('likes')
                        .delete()
                        .eq('post_id', post.id)
                        .eq('user_id', currentUser.id);

                    if (error) throw error;

                } else {
                    const { error } = await supabase
                        .from('likes')
                        .insert({
                            post_id: post.id,
                            user_id: currentUser.id
                        });

                    if (error) throw error;
                }

                await loadPosts();

            } catch (error) {
                console.error(error);
                alert('تعذر تحديث الإعجاب: ' + error.message);
                likeButton.disabled = false;
            }
        });

        article.append(content, date, likeButton);
        postsContainer.appendChild(article);
    });
}
.like-btn {
    margin-top: 12px;
    padding: 9px 16px;
    color: var(--text);
    background: transparent;
    border: 1px solid var(--border);
    border-radius: 8px;
    cursor: pointer;
}

.like-btn.liked {
    color: #ff5b70;
    border-color: #ff5b70;
}

.like-btn:disabled {
    opacity: 0.6;
}
