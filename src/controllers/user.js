const db = require('../dbClient')

module.exports = {
  create: (user, callback) => {
    // Create User schema
    const userObj = {
      firstname: user.firstname || '',
      lastname: user.lastname || '',
    }

    // Check parameters
    if(!user || !user.username)
      return callback(new Error("Wrong user parameters"), null)

    // Check if user already exists
    db.exists(user.username, (err, exists) => {
      if (err) return callback(err, null)
        if (exists) return callback(new Error("User already exists"), null)

      // Save to DB
      db.hmset(user.username, userObj, (err, res) => {
        if (err) return callback(err, null)
        callback(null, res) // Return callback
      })
    })
    
  },
  get: (username, callback) => {
    if(!username)
      return callback(new Error("Wrong user parameters"), null)
    db.hgetall(username, (err, res) => {
      if (err) return callback(err, null)
      if (!res) return callback(new Error("User doesn't exist"), null)
      callback(null, res) // Return callback
    })
  },

  update: (username, user, callback) => {
    if (!username || !user || (!user.firstname && !user.lastname))
      return callback(new Error("Wrong user parameters"), null)
    db.exists(username, (err, exists) => {
      if (err) return callback(err, null)
      if (!exists) return callback(new Error("User doesn't exist"), null)
      const fields = {}
      if (user.firstname) fields.firstname = user.firstname
      if (user.lastname) fields.lastname = user.lastname
      db.hmset(username, fields, (err, res) => {
        if (err) return callback(err, null)
        callback(null, res)
      })
    })
  },

  delete: (username, callback) => {
    if (!username)
      return callback(new Error("Wrong user parameters"), null)
    db.del(username, (err, deleted) => {
      if (err) return callback(err, null)
      if (!deleted) return callback(new Error("User doesn't exist"), null)
      callback(null, deleted)
    })
  }
}
