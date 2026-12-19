
async function loadPosts() {
    postsContainer.textContent = 'جاري تحميل المنشورات...';

    try {
        // تحميل المنشورات
        const { data: posts, error: postsError } = await supabase
            .from('posts')
            .select('*')
            .order('created_at', { ascending: false });

        if (postsError) throw postsError;

        // تحميل الإعجابات
        const { data: likes, error: likesError } = await supabase
            .from('likes')
            .select('post_id, user_id');

        if (likesError) throw likesError;

        postsContainer.innerHTML = '';

        if (!posts || posts.length === 0) {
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

            let liked = Boolean(
                currentUser &&
                postLikes.some(like => like.user_id === currentUser.id)
            );

            const likeButton = document.createElement('button');
            likeButton.type = 'button';
            likeButton.className = 'like-btn';

            function updateLikeButton() {
                likeButton.textContent =
                    `${liked ? '❤️' : '🤍'} إعجاب (${postLikes.length})`;

                likeButton.classList.toggle('liked', liked);
            }

            updateLikeButton();

            likeButton.addEventListener('click', async () => {
                if (!currentUser) {
                    alert('سجّل الدخول أولاً للإعجاب.');

                    if (loginModal) {
                        loginModal.hidden = false;
                    }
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

                        const index = postLikes.findIndex(
                            like => like.user_id === currentUser.id
                        );

                        if (index !== -1) postLikes.splice(index, 1);

                        liked = false;

                    } else {
                        const { error } = await supabase
                            .from('likes')
                            .insert({
                                post_id: post.id,
                                user_id: currentUser.id
                            });

                        if (error) throw error;

                        postLikes.push({
                            post_id: post.id,
                            user_id: currentUser.id
                        });

                        liked = true;
                    }

                    updateLikeButton();

                } catch (error) {
                    console.error('Like error:', error);
                    alert('تعذر تحديث الإعجاب: ' + error.message);

                } finally {
                    likeButton.disabled = false;
                }
            });

            article.append(content, date, likeButton);
            postsContainer.appendChild(article);
        });

    } catch (error) {
        console.error('Load posts error:', error);
        postsContainer.textContent = 'حدث خطأ أثناء تحميل المنشورات.';
    }
}
