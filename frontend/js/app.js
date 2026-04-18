document.addEventListener('DOMContentLoaded', () => {
  const feedContainer = document.getElementById('feed-container');
  const createPostForm = document.getElementById('create-post-form');
  const profileLink = document.getElementById('nav-profile-link');

  let user = null;
  try {
    const userStr = localStorage.getItem('user');
    if (userStr && userStr !== 'undefined') {
      user = JSON.parse(userStr);
    }
  } catch (e) {
    console.error('Error parsing user from localStorage', e);
    localStorage.clear();
    window.location.href = 'auth.html';
    return;
  }

  if (user && profileLink) {
    profileLink.href = `profile.html?id=${user.id}`;
  }

  const loadPosts = async () => {
    try {
      const posts = await fetchAPI('/posts');
      renderPosts(posts);
    } catch (err) {
      feedContainer.innerHTML = `<p style="color: var(--danger)">Error loading feed</p>`;
    }
  };

  const renderPosts = (posts) => {
    feedContainer.innerHTML = '';
    posts.forEach(post => {
      const postEl = document.createElement('div');
      postEl.className = 'glass post-card';
      const isLiked = (post.likes || []).includes(user?.id);
      
      let commentsHTML = '';
      (post.comments || []).forEach(comment => {
        commentsHTML += `
          <div class="comment">
            <img src="${comment.user?.avatar || 'https://via.placeholder.com/50'}" class="avatar" alt="Avatar">
            <div class="comment-content">
              <a href="profile.html?id=${comment.user?._id}" class="comment-author">${comment.user?.username || 'Unknown User'}</a>
              <p>${comment.content}</p>
            </div>
          </div>
        `;
      });

      postEl.innerHTML = `
        <div class="post-header">
          <img src="${post.user?.avatar || 'https://via.placeholder.com/50'}" class="avatar" alt="Avatar">
          <div>
            <a href="profile.html?id=${post.user?._id}" class="post-author">${post.user?.username || 'Unknown User'}</a>
            <div class="post-date">${new Date(post.createdAt || Date.now()).toLocaleString()}</div>
          </div>
        </div>
        <div class="post-content">${post.content || ''}</div>
        <div class="post-actions">
          <button class="action-btn ${isLiked ? 'active' : ''}" onclick="toggleLike('${post._id}')">
            <i class="fas fa-heart"></i> <span id="like-count-${post._id}">${post.likes.length}</span>
          </button>
          <button class="action-btn" onclick="toggleComments('${post._id}')">
            <i class="fas fa-comment"></i> ${post.comments.length}
          </button>
        </div>
        <div class="comments-section" id="comments-${post._id}" style="display: none;">
          ${commentsHTML}
          <div class="comment-input-wrapper">
            <input type="text" class="form-control" id="comment-input-${post._id}" placeholder="Write a comment...">
            <button class="btn" onclick="addComment('${post._id}')">Send</button>
          </div>
        </div>
      `;
      feedContainer.appendChild(postEl);
    });
  };

  createPostForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const content = document.getElementById('post-content-input').value;
    try {
      await fetchAPI('/posts', {
        method: 'POST',
        body: JSON.stringify({ content })
      });
      document.getElementById('post-content-input').value = '';
      loadPosts();
    } catch (err) {
      alert(err.message);
    }
  });

  window.toggleLike = async (postId) => {
    try {
      const likes = await fetchAPI(`/posts/${postId}/like`, { method: 'PUT' });
      const likeCountSpan = document.getElementById(`like-count-${postId}`);
      likeCountSpan.textContent = likes.length;
      const btn = likeCountSpan.parentElement;
      if (likes.includes(user.id)) btn.classList.add('active');
      else btn.classList.remove('active');
    } catch (err) {
      alert(err.message);
    }
  };

  window.toggleComments = (postId) => {
    const el = document.getElementById(`comments-${postId}`);
    el.style.display = el.style.display === 'none' ? 'block' : 'none';
  };

  window.addComment = async (postId) => {
    const input = document.getElementById(`comment-input-${postId}`);
    const content = input.value;
    if (!content.trim()) return;
    try {
      await fetchAPI(`/posts/${postId}/comment`, {
        method: 'POST',
        body: JSON.stringify({ content })
      });
      loadPosts(); // Reload feed to see comment
    } catch (err) {
      alert(err.message);
    }
  };

  loadPosts();
});
