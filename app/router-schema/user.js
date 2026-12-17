module.exports = {
  "/api/user": {
    get: {
      query: {
        type: "object",
        properties: {
          user_id: { type: "string" },
        },
        required: ["user_id"],
      },
    },
    post: {
      body: {
        type: "object",
        properties: {
          username: { type: "string" },
          nickname: { type: "string" },
          desc: { type: "string" },
          sex: { type: "number" },
        },
        required: ["username", "nickname", "sex"],
      },
    },
  },
};
