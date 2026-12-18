
/* =========================
   AHWETNA SOCIAL ENGINE
========================= */

const postInput = document.getElementById("postInput");

const publishBtn = document.getElementById("publishBtn");

const postsContainer = document.getElementById("postsContainer");

// Load saved posts

let posts = [];

try {
    posts = JSON.parse(
        localStorage.getItem("ahwetna_posts")
    ) || [];

    if (!Array.isArray(posts)) {
        posts = [];
    }
} catch (error) {
    posts = [];
}

// Save posts

function savePosts() {
    localStorage.setItem(
        "ahwetna_posts",
        JSON.stringify(posts)
    );
}

// Render posts

function renderPosts() {

    postsContainer.innerHTML = "";

    if (posts.length === 0) {

        postsContainer.innerHTML = `
            <div class="empty-message">
                ☕ لسه مفيش منشورات.
                كن أول من يشارك حكاية!
            </div>
        `;

        return;
    }

    posts.forEach(post => {

        const card = document.createElement("article");

        card.className = "post-card";

        const title = document.createElement("h3");

        title.textContent = "👤 زائر";

        const content = document.createElement("p");

        content.textContent = post.text;

        const meta = document.createElement("div");

        meta.className = "post-meta";

        meta.textContent = post.date;

        const actions = document.createElement("div");

        actions.className = "post-buttons";

        const likeBtn = document.createElement("button");

        likeBtn.textContent = `❤️ ${post.likes}`;

        if (post.liked) {
            likeBtn.classList.add("liked");
        }

        likeBtn.addEventListener("click", () => {

            post.liked = !post.liked;

            post.likes += post.liked ? 1 : -1;

            savePosts();

            renderPosts();

        });

        actions.appendChild(likeBtn);

        card.append(
            title,
            content,
            meta,
            actions
        );

        postsContainer.appendChild(card);

    });

}

// Publish new post

publishBtn.addEventListener("click", () => {

    const text = postInput.value.trim();

    if (!text) {

        alert("اكتب حاجة الأول ☕");

        return;
    }

    const newPost = {

        id: Date.now(),

        text: text,

        likes: 0,

        liked: false,

        date: new Date().toLocaleString("ar-EG")

    };

    posts.unshift(newPost);

    savePosts();

    renderPosts();

    postInput.value = "";

});

// Initial render

renderPosts();

console.log("Ahwetna Social is running!");
