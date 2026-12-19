
import { supabase } from './supabase-config.js';

const postInput = document.getElementById('postInput');
const publishBtn = document.getElementById('publishBtn');
const postsContainer = document.getElementById('postsContainer');

// تحميل المنشورات
async function loadPosts() {
  postsContainer.innerHTML = '<p>جاري تحميل المنشورات...</p>';

  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    postsContainer.innerHTML = '<p>حدث خطأ في تحميل المنشورات.</p>';
    console.error(error);
    return;
  }

  postsContainer.innerHTML = '';

  data.forEach(post => {
    const article = document.createElement('article');
    article.className = 'post';

    const content = document.createElement('p');
    content.textContent = post.content;

    const date = document.createElement('small');
    date.textContent = new Date(post.created_at).toLocaleString('ar-EG');

    article.append(content, date);
    postsContainer.appendChild(article);
  });
}

// نشر منشور
publishBtn.addEventListener('click', async () => {
  const content = postInput.value.trim();

  if (!content) {
    alert('اكتب منشور الأول!');
    return;
  }

  publishBtn.disabled = true;

  const { error } = await supabase
    .from('posts')
    .insert({
      content: content
    });

  publishBtn.disabled = false;

  if (error) {
    console.error(error);
    alert('لم يتم نشر المنشور. تأكد من تسجيل الدخول وصلاحيات قاعدة البيانات.');
    return;
  }

  postInput.value = '';
  await loadPosts();
});

loadPosts();
