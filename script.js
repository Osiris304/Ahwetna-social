
document.addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('loginOpenBtn');
    const modal = document.getElementById('loginModal');

    console.log('Ahwetna test started');
    console.log('Login button:', btn);
    console.log('Login modal:', modal);

    if (!btn || !modal) {
        alert('لم يتم العثور على زر الدخول أو نافذته!');
        return;
    }

    btn.addEventListener('click', () => {
        alert('زر الدخول يعمل!');
        modal.hidden = false;
    });
});
