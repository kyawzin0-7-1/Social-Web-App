export const postQueryKeys = {
  feed: ["posts"],
  profile: ["posts", "user-profile"],
  detail: (id) => ["posts", id],
};
