# Private photographs

Place real photographs for Memory Lane in this folder. Everything in this
folder except this README is ignored by Git.

Reference a photograph in `src/config/private/personal.ts` like this:

```ts
photo: '/private-photos/our-first-coffee.jpg'
```

Remember: files in `public/` are copied into the production build. They are
public to anyone who can open the deployed website. Use genuine access
protection before publishing private photographs.
