module.exports = {
  rest: {
    defaultLimit: 25,
    maxLimit: 100,
    withCount: true,
  },
  api: {
    rest: {
      enabled: true,
      crawler: false,
    },
    graphql: {
      enabled: false,
    },
  },
};
