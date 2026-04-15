document.addEventListener('DOMContentLoaded', () => {
  const profileHeader = document.getElementById('profile-header');
  const postsContainer = document.getElementById('user-posts-container');
  
  const urlParams = new URLSearchParams(window.location.search);
  const profileId = urlParams.get('id');
  const loggedInUser = JSON.parse(localStorage.getItem('user'));

  if (!profileId) {
    window.location.href = `index.html`;
    return;
  }

  const loadProfile = async () => {
    try {
      const user = await fetchAPI(`/users/${profileId}`);
      const isFollowing = user.followers.includes(loggedInUser?.id);
      const isSelf = user._id === loggedInUser?.id;

      let followBtnHTML = '';
      if (!isSelf) {
        followBtnHTML = `<button class="btn ${isFollowing ? 'btn-outline' : ''}" onclick="toggleFollow('${user._id}')">
          ${isFollowing ? 'Unfollow' : 'Follow'}
        </button>`;
      }

      profileHeader.innerHTML = `
        <img src="${user.avatar}" class="profile-avatar" alt="Avatar">
        <div class="profile-info">
          <h2>${user.username}</h2>
          <p>${user.bio}</p>
          <div class="profile-stats">
            <span>${user.followers.length} Followers</span>
            <span>${user.following.length} Following</span>
          </div>
          <div style="margin-top: 1rem;">
            ${followBtnHTML}
          </div>
        </div>
      `;
      
      loadUserPosts();
    } catch (err) {
      profileHeader.innerHTML = `<p style="color: var(--danger)">User not found</p>`;
    }
  };

  const loadUserPosts = async () => {
    try {
      const posts = await fetchAPI(`/posts/user/${profileId}`);
      renderPosts(posts);
    } catch (err) {
      postsContainer.innerHTML = `<p style="color: var(--danger)">Error loading posts</p>`;
    }
  };

  const renderPosts = (posts) => {
    postsContainer.innerHTML = '';
    if (posts.length === 0) {
      postsContainer.innerHTML = '<p>No posts yet.</p>';
      return;
    }

    posts.forEach(post => {
      const postEl = document.createElement('div');
      postEl.className = 'glass post-card';
      let isLiked = false;
      if (loggedInUser) isLiked = post.likes.includes(loggedInUser.id);
      
      postEl.innerHTML = `
        <div class="post-header">
          <img src="${post.user.avatar}" class="avatar" alt="Avatar">
          <div>
            <div class="post-author">${post.user.username}</div>
            <div class="post-date">${new Date(post.createdAt).toLocaleString()}</div>
          </div>
        </div>
        <div class="post-content">${post.content}</div>
        <div class="post-actions">
          <button class="action-btn ${isLiked ? 'active' : ''}" disabled>
            <i class="fas fa-heart"></i> ${post.likes.length}
          </button>
          <button class="action-btn" disabled>
            <i class="fas fa-comment"></i> ${post.comments.length}
          </button>
        </div>
      `;
      postsContainer.appendChild(postEl);
    });
  };

  window.toggleFollow = async (userId) => {
    try {
      await fetchAPI(`/users/${userId}/follow`, { method: 'POST' });
      loadProfile(); // Reload profile to update follow count and button
    } catch (err) {
      alert(err.message);
    }
  };

  loadProfile();
});
