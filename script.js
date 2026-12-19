
import { supabase } from './supabase-config.js';

// عناصر الصفحة
const userInfo = document.getElementById('userInfo');
const loginOpenBtn = document.getElementById('loginOpenBtn');
const signupOpenBtn = document.getElementById('signupOpenBtn');
const logoutBtn = document.getElementById('logoutBtn');

const loginModal = document.getElementById('loginModal');
const signupModal = document.getElementById('signupModal');

const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');

const postInput = document.getElementById('postInput');
const publishBtn = document.getElementById('publishBtn');
const postsContainer = document.getElementById('postsContainer');

let currentUser = null;

// فتح وإغلاق النوافذ
loginOpenBtn.addEventListener('click', () => {
    loginModal.hidden = false;
});

signupOpenBtn.addEventListener('click', () => {
    signupModal.hidden = false;
});

document.querySelectorAll('[data-close]').forEach(button => {
    button.addEventListener('click', () => {
        document.getElementById(button.dataset.close).hidden = true;
    });
});

// إنشاء حساب
signupForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const name = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value;

    if (!name) {
        alert('اكتب اسم المستخدم');
        return;
    }

    const button = signupForm.querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = 'جاري إنشاء الحساب...';

    const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                display_name: name
            }
        }
    });

    button.disabled = false;
    button.textContent = 'إنشاء الحساب';

    if (error) {
        alert('خطأ: ' + error.message);
        return;
    }

    signupForm.reset();
    signupModal.hidden = true;

    if (data.session) {
        alert('تم إنشاء حسابك بنجاح!');
    } else {
        alert('تم إنشاء الحساب. راجع بريدك الإلكتروني لتأكيده ثم سجّل الدخول.');
    }
});

// تسجيل الدخول
loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    const button = loginForm.querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = 'جاري تسجيل الدخول...';

    const { error } = await supabase.auth.signInWithPassword({
        email,
        password
    });

    button.disabled = false;
    button.textContent = 'دخول';

    if (error) {
        alert('تعذر تسجيل الدخول: ' + error.message);
        return;
    }

    loginForm.reset();
    loginModal.hidden = true;
    alert('تم تسجيل الدخول بنجاح!');
});

// تسجيل الخروج
logoutBtn.addEventListener('click', async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
        alert(error.message);
    }
});

// تحديث واجهة المستخدم
function updateUserInterface(user) {
    currentUser = user;

    if (user) {
        const name =
            user.user_metadata?.display_name ||
            user.email?.split('@')[0] ||
            'مستخدم';

        userInfo.textContent = '👤 ' + name;
        loginOpenBtn.hidden = true;
        signupOpenBtn.hidden = true;
        logoutBtn.hidden = false;
    } else {
        userInfo.textContent = '👤 زائر';
        loginOpenBtn.hidden = false;
        signupOpenBtn.hidden = false;
        logoutBtn.hidden = true;
    }
}

// تحميل المنشورات
async function loadPosts() {
    postsContainer.textContent = 'جاري تحميل المنشورات...';

    const { data, error } = await supabase
        .from('posts')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        console.error(error);
        postsContainer.textContent = 'تعذر تحميل المنشورات.';
        return;
    }

    postsContainer.innerHTML = '';

    if (data.length === 0) {
        postsContainer.textContent = 'لسه مفيش منشورات. كن أول من يشارك حكاية!';
        return;
    }

    data.forEach(post => {
        const article = document.createElement('article');
        article.className = 'post';

        const content = document.createElement('p');
        content.textContent = post.content;

        const date = document.createElement('small');
        date.textContent = post.created_at
            ? new Date(post.created_at).toLocaleString('ar-EG')
            : '';

        article.append(content, date);
        postsContainer.appendChild(article);
    });
}

// نشر منشور
publishBtn.addEventListener('click', async () => {
    if (!currentUser) {
        alert('سجّل الدخول أولاً حتى تستطيع النشر.');
        loginModal.hidden = false;
        return;
    }

    const content = postInput.value.trim();

    if (!content) {
        alert('اكتب منشورًا أولاً.');
        return;
    }

    publishBtn.disabled = true;
    publishBtn.textContent = 'جاري النشر...';

    const { error } = await supabase
        .from('posts')
        .insert({
            content,
            user_id: currentUser.id
        });

    publishBtn.disabled = false;
    publishBtn.textContent = 'نشر المنشور';

    if (error) {
        console.error(error);
        alert('تعذر نشر المنشور: ' + error.message);
        return;
    }

    postInput.value = '';
    await loadPosts();

    alert('تم نشر منشورك بنجاح! ☕');
});

// فحص جلسة المستخدم عند فتح الموقع
const { data: { session }, error: sessionError } =
    await supabase.auth.getSession();

if (sessionError) {
    console.error(sessionError);
}

updateUserInterface(session?.user || null);

// متابعة الدخول والخروج
supabase.auth.onAuthStateChange((_event, session) => {
    updateUserInterface(session?.user || null);
});

loadPosts();

/* =========================
   POST LIKE BUTTON
========================= */

.post-actions {
    display: flex;
    align-items: center;
    margin-top: 15px;
    padding-top: 12px;
    border-top: 1px solid var(--border);
}

.like-btn {
    background: transparent;
    color: var(--text);
    border: 1px solid var(--border);
    padding: 9px 16px;
    border-radius: 8px;
    cursor: pointer;
    font-size: 14px;
    transition: 0.2s ease;
}

.like-btn:hover {
    border-color: var(--gold);
    background: rgba(212, 175, 55, 0.1);
}

.like-btn.liked {
    color: #ff5b70;
    border-color: #ff5b70;
}

.like-btn:disabled {
    opacity: 0.6;
    cursor: wait;
}
