const express = require('express')
const userController = require('../controllers/user')
const { ignoredFields } = require('../utils/fields')

// On update, the username comes from the URL and cannot be changed
const UPDATE_FIELDS = ['firstname', 'lastname']

const userRouter = express.Router()

// Maps a controller error to an HTTP status code
const errorStatus = (err) => {
  if (err.message === "User doesn't exist") return 404
  if (err.message === "User already exists") return 409
  return 400
}

const reply = (resp, successStatus, ignored = []) => (err, res) => {
  if (err) {
    return resp.status(errorStatus(err)).json({ status: "error", msg: err.message })
  }
  const respObj = { status: "success", msg: res }
  if (ignored.length) {
    respObj.warning = `Ignored fields (not saved): ${ignored.join(', ')}`
  }
  resp.status(successStatus).json(respObj)
}

userRouter
  .post('/', (req, resp) => {
    userController.create(req.body, reply(resp, 201, ignoredFields(req.body)))
  })
  .get('/:username', (req, resp) => {
    userController.get(req.params.username, reply(resp, 200))
  })
  .put('/:username', (req, resp) => {
    userController.update(req.params.username, req.body,
      reply(resp, 200, ignoredFields(req.body, UPDATE_FIELDS)))
  })
  .delete('/:username', (req, resp) => {
    userController.delete(req.params.username, reply(resp, 200))
  })

module.exports = userRouter