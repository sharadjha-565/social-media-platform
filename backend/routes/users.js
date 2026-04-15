const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');

router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ msg: 'User not found' });
    res.json(user);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

router.post('/:id/follow', auth, async (req, res) => {
  try {
    const userToFollow = await User.findById(req.params.id);
    const currentUser = await User.findById(req.user.id);

    if (!userToFollow || !currentUser) {
      return res.status(404).json({ msg: 'User not found' });
    }

    if (userToFollow.id === currentUser.id) {
      return res.status(400).json({ msg: 'You cannot follow yourself' });
    }

    const isFollowing = currentUser.following.includes(userToFollow.id);
    if (isFollowing) {
      currentUser.following = currentUser.following.filter(id => id.toString() !== userToFollow.id);
      userToFollow.followers = userToFollow.followers.filter(id => id.toString() !== currentUser.id);
      await currentUser.save();
      await userToFollow.save();
      return res.json({ msg: 'Unfollowed', following: currentUser.following });
    } else {
      currentUser.following.push(userToFollow.id);
      userToFollow.followers.push(currentUser.id);
      await currentUser.save();
      await userToFollow.save();
      return res.json({ msg: 'Followed', following: currentUser.following });
    }
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
