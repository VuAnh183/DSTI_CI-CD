// Fields that are actually stored in Redis
const ALLOWED_FIELDS = ['username', 'firstname', 'lastname']

// Returns the body fields that will NOT be saved
const ignoredFields = (body = {}, allowed = ALLOWED_FIELDS) =>
  Object.keys(body).filter((key) => !allowed.includes(key))

module.exports = { ALLOWED_FIELDS, ignoredFields }