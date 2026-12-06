module.exports = {
  '/api/user': {
    get: {
      query: {
        type: 'object',
        properties: {
          user_id: { type: 'string' },
        },
        required: ['user_id'],
      },
    }
  },
}