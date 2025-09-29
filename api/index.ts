import express from 'express';
import data from './data';

const app = express();
const PORT = 3000;

app.use(express.json());

app.get('/users', (_, res) => {
  res.send(data.users);
})

app.get('/posts/:userId', (req, res) => {
  const userId = parseInt(req.params.userId);
  const user = data.users.find(u => u.id === userId);
  if (!user) {
    res.status(404).send({ message: 'User not found' });
    return
  }
  const posts = data.posts.filter(p => p.userId === userId);
  res.send(posts);
})

app.listen(PORT, function (err) {
  if (err) console.log(err);
  console.log("Server listening on PORT", PORT);
});
