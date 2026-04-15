const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const User = require('../models/User');

router.post('/', auth, async (req, res) => {
  try {
    const newPost = new Post({
      content: req.body.content,
      user: req.user.id
    });
    const post = await newPost.save();
    
    const populatedPost = await Post.findById(post.id).populate('user', ['username', 'avatar']);
    res.json(populatedPost);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

router.get('/', async (req, res) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 }).populate('user', ['username', 'avatar']).populate({
      path: 'comments',
      populate: { path: 'user', select: 'username avatar' }
    });
    res.json(posts);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

router.get('/user/:userId', async (req, res) => {
  try {
    const posts = await Post.find({ user: req.params.userId }).sort({ createdAt: -1 }).populate('user', ['username', 'avatar']).populate({
      path: 'comments',
      populate: { path: 'user', select: 'username avatar' }
    });
    res.json(posts);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

router.put('/:id/like', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ msg: 'Post not found' });

    if (post.likes.includes(req.user.id)) {
      post.likes = post.likes.filter(like => like.toString() !== req.user.id);
    } else {
      post.likes.push(req.user.id);
    }
    await post.save();
    res.json(post.likes);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

router.post('/:id/comment', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ msg: 'Post not found' });

    const newComment = new Comment({
      post: req.params.id,
      user: req.user.id,
      content: req.body.content
    });
    const comment = await newComment.save();
    
    post.comments.push(comment.id);
    await post.save();
    
    const populatedComment = await Comment.findById(comment.id).populate('user', ['username', 'avatar']);
    res.json(populatedComment);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
