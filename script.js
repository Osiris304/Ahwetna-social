
import { supabase } from './supabase-config.js';

// عناصر الصفحة
const loginOpenBtn = document.getElementById('loginOpenBtn');
const signupOpenBtn = document.getElementById('signupOpenBtn');
const logoutBtn = document.getElementById('logoutBtn');

const loginModal = document.getElementById('loginModal');
const signupModal = document.getElementById('signupModal');

const userInfo = document.getElementById('userInfo');

// فتح النوافذ
loginOpenBtn.addEventListener('click', () => {
    loginModal.hidden = false;
});

signupOpenBtn.addEventListener('click', () => {
    signupModal.hidden = false;
});

// إغلاق النوافذ
document.querySelectorAll('.close-modal').forEach(button => {
    button.addEventListener('click', () => {
        const modal = document.getElementById(button.dataset.close);
        if (modal) modal.hidden = true;
    });
});

// تسجيل الدخول
document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    const { error } = await supabase.auth.signInWithPassword({
        email,
        password
    });

    if (error) {
        alert(error.message);
        return;
    }

    loginModal.hidden = true;
    alert('تم تسجيل الدخول بنجاح ☕');
});

// إنشاء حساب
document.getElementById('signupForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;

    const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                username: name
            }
        }
    });

    if (error) {
        alert(error.message);
        return;
    }

    signupModal.hidden = true;
    alert('تم إنشاء الحساب بنجاح ☕');
});

// تسجيل الخروج
logoutBtn.addEventListener('click', async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
        alert(error.message);
        return;
    }

    alert('تم تسجيل الخروج');
});

// تحديث حالة المستخدم
async function updateUser() {
    const { data } = await supabase.auth.getUser();
    const user = data.user;

    if (user) {
        userInfo.textContent = '👤 ' + (
            user.user_metadata?.username || user.user_metadata?.name || user.email
        );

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

supabase.auth.onAuthStateChange(() => {
    updateUser();
});

updateUser();
