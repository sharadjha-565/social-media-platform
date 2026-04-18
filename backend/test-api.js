fetch('http://127.0.0.1:5000/api/posts').then(res => res.json()).then(console.log).catch(console.error);
