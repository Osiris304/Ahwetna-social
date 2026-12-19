
import { supabase } from './supabase-config.js';

// ==============================
// AHWETNA - COMPLETE SCRIPT
// ==============================

// عناصر الصفحة
const userInfo = document.getElementById('userInfo');

const loginOpenBtn = document.getElementById('loginOpenBtn');
const signupOpenBtn = document.getElementById('signupOpenBtn');
const logoutBtn = document.getElementById('logoutBtn');

const loginModal = document.getElementById('loginModal');
const signupModal = document.getElementById('signupModal');

const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');

const publishBtn = document.getElementById('publishBtn');
const postInput = document.getElementById('postInput');
const postsContainer = document.getElementById('postsContainer');

let currentUser = null;

// ==============================
// فتح وإغلاق النوافذ
// ==============================

loginOpenBtn.addEventListener('click', () => {
    loginModal.hidden = false;
});

signupOpenBtn.addEventListener('click', () => {
    signupModal.hidden = false;
});

document.querySelectorAll('[data-close]').forEach(button => {
    button.addEventListener('click', () => {
        const modal = document.getElementById(
            button.dataset.close
        );

        if (modal) modal.hidden = true;
    });
});

// ==============================
// تحديث واجهة المستخدم
// ==============================

function updateUserInterface() {
    if (currentUser) {
        const username =
            currentUser.user_metadata?.username ||
            currentUser.email;

        userInfo.textContent = `👤 ${username}`;

        loginOpenBtn.hidden = true;
        signupOpenBtn.hidden = true;
        logoutBtn.hidden = false;

    } else {
        userInfo.textContent = '👤 زبون';

        loginOpenBtn.hidden = false;
        signupOpenBtn.hidden = false;
        logoutBtn.hidden = true;
    }
}

// ==============================
// تسجيل حساب جديد
// ==============================

signupForm.addEventListener('submit', async event => {
    event.preventDefault();

    const name = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value;

    if (!name || !email || password.length < 8) {
        alert('تأكد من إدخال البيانات بشكل صحيح.');
        return;
    }

    const submitButton = signupForm.querySelector(
        'button[type="submit"]'
    );

    submitButton.disabled = true;

    try {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    username: name
                }
            }
        });

        if (error) throw error;

        signupForm.reset();
        signupModal.hidden = true;

        if (data.session) {
            alert('تم إنشاء الحساب بنجاح!');
        } else {
            alert('تم إنشاء الحساب. تحقق من بريدك الإلكتروني إذا طُلب منك ذلك.');
        }

    } catch (error) {
        console.error('Signup error:', error);
        alert('تعذر إنشاء الحساب: ' + error.message);

    } finally {
        submitButton.disabled = false;
    }
});

// ==============================
// تسجيل الدخول
// ==============================

loginForm.addEventListener('submit', async event => {
    event.preventDefault();

    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    const submitButton = loginForm.querySelector(
        'button[type="submit"]'
    );

    submitButton.disabled = true;

    try {
        const { error } = await supabase.auth.signInWithPassword({
            email,
            password
        });

        if (error) throw error;

        loginForm.reset();
        loginModal.hidden = true;

        alert('تم تسجيل الدخول بنجاح!');

    } catch (error) {
        console.error('Login error:', error);
        alert('تعذر تسجيل الدخول: ' + error.message);

    } finally {
        submitButton.disabled = false;
    }
});

// ==============================
// تسجيل الخروج
// ==============================

logoutBtn.addEventListener('click', async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
        console.error(error);
        alert('تعذر تسجيل الخروج: ' + error.message);
    }
});

// ==============================
// تحميل المنشورات والإعجابات
// ==============================

async function loadPosts() {
    postsContainer.textContent = 'جاري تحميل المنشورات...';

    try {
        const { data: posts, error: postsError } = await supabase
            .from('posts')
            .select('*')
            .order('created_at', { ascending: false });

        if (postsError) throw postsError;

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
                postLikes.some(
                    like => like.user_id === currentUser.id
                )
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

                        const index = postLikes.findIndex(
                            like =>
                                like.post_id === post.id &&
                                like.user_id === currentUser.id
                        );

                        if (index !== -1) {
                            postLikes.splice(index, 1);
                        }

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
        console.error('Posts error:', error);
        postsContainer.textContent =
            'حدث خطأ أثناء تحميل المنشورات.';
    }
}

// ==============================
// نشر منشور
// ==============================

publishBtn.addEventListener('click', async () => {
    if (!currentUser) {
        alert('سجّل الدخول أولاً لنشر منشور.');
        loginModal.hidden = false;
        return;
    }

    const content = postInput.value.trim();

    if (!content) {
        alert('اكتب محتوى المنشور أولاً.');
        return;
    }

    publishBtn.disabled = true;

    try {
        const { error } = await supabase
            .from('posts')
            .insert({
                user_id: currentUser.id,
                content: content
            });

        if (error) throw error;

        postInput.value = '';

        await loadPosts();

        alert('تم نشر المنشور بنجاح!');

    } catch (error) {
        console.error('Publish error:', error);
        alert('تعذر نشر المنشور: ' + error.message);

    } finally {
        publishBtn.disabled = false;
    }
});

// ==============================
// متابعة حالة تسجيل الدخول
// ==============================

async function initializeApp() {
    const { data, error } = await supabase.auth.getSession();

    if (error) {
        console.error('Session error:', error);
    }

    currentUser = data?.session?.user || null;

    updateUserInterface();
    await loadPosts();
}

supabase.auth.onAuthStateChange((event, session) => {
    currentUser = session?.user || null;

    updateUserInterface();

    if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') {
        loadPosts();
    }
});

initializeApp();
