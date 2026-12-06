module.exports = ({ env }) => ({
  auth: {
    // admin JWT-Secret; besser aus ENV kommen (ADMIN_JWT_SECRET)
    secret: env("ADMIN_JWT_SECRET", "fV4pQ7mZ9rT2wX8yK5nB1cL6dA3sG0eHjU7iY4oN2vP8mQ5tR9wX3eZ6kL1cB4nD7"),
  },
  apiToken: {
    // Salt für API-Token-Hashes; besser aus ENV (API_TOKEN_SALT)
    salt: env("API_TOKEN_SALT", "a2F0c0F0e2R3dTR2WTh5WjFiQzRkZTFlRm0oT2pwU3J0VzI4eDlqS3Ju"),
  },
  transfer: {
    token: {
      salt: env("TRANSFER_TOKEN_SALT", "dGV4dHUhb3JlbnNhbHRmb3J0cmFuc2ZlcmVuOTg3NjU0MzIxMA=="),
    },
  },
});
